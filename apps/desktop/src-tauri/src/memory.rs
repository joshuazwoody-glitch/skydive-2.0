use serde::{Deserialize, Serialize};
use std::{fs, path::{Path, PathBuf}, time::{SystemTime, UNIX_EPOCH}};
use uuid::Uuid;

const MAX_ENTRIES: usize = 1_000;
const MAX_CONTENT_CHARS: usize = 4_000;
const STOPWORDS: &[&str] = &[
    "the", "and", "for", "with", "this", "that", "from", "into", "your",
    "you", "are", "was", "were", "have", "has", "had", "not", "but",
    "open", "check", "please", "then", "there", "their", "about", "over",
    "under", "after", "before", "latest", "some", "any", "all", "one",
];

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MemoryEntry {
    pub id: String,
    pub created_at_ms: u128,
    pub content: String,
}

fn file_path(app_data_dir: &Path) -> PathBuf {
    app_data_dir.join("memory.json")
}

fn load_all(app_data_dir: &Path) -> Result<Vec<MemoryEntry>, String> {
    let path = file_path(app_data_dir);
    if !path.exists() {
        return Ok(Vec::new());
    }
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("Could not read local memory: {e}"))?;
    serde_json::from_str(&raw)
        .map_err(|e| format!("Local memory file is invalid JSON: {e}"))
}

fn persist(app_data_dir: &Path, entries: &[MemoryEntry]) -> Result<(), String> {
    fs::create_dir_all(app_data_dir)
        .map_err(|e| format!("Could not create local app-data folder: {e}"))?;
    let path = file_path(app_data_dir);
    let temporary = app_data_dir.join("memory.json.tmp");
    let bytes = serde_json::to_vec_pretty(entries)
        .map_err(|e| format!("Could not encode local memory: {e}"))?;
    fs::write(&temporary, bytes)
        .map_err(|e| format!("Could not write local memory: {e}"))?;
    if path.exists() {
        fs::remove_file(&path)
            .map_err(|e| format!("Could not replace local memory: {e}"))?;
    }
    fs::rename(&temporary, &path)
        .map_err(|e| format!("Could not finalize local memory: {e}"))
}

pub fn save(app_data_dir: &Path, content: &str) -> Result<MemoryEntry, String> {
    let content = content.trim();
    if content.is_empty() || content.chars().count() > MAX_CONTENT_CHARS {
        return Err(format!("Memory must contain 1–{MAX_CONTENT_CHARS} characters."));
    }
    let mut entries = load_all(app_data_dir)?;
    if entries.len() >= MAX_ENTRIES {
        entries.pop();
    }
    let entry = MemoryEntry {
        id: Uuid::new_v4().to_string(),
        created_at_ms: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis(),
        content: content.to_string(),
    };
    entries.insert(0, entry.clone());
    persist(app_data_dir, &entries)?;
    Ok(entry)
}

pub fn search(app_data_dir: &Path, query: &str) -> Result<Vec<MemoryEntry>, String> {
    let entries = load_all(app_data_dir)?;
    let query = query.trim().to_lowercase();
    if query.is_empty() {
        return Ok(entries.into_iter().take(100).collect());
    }
    let tokens: Vec<String> = query
        .split(|character: char| !character.is_alphanumeric())
        .filter(|token| token.chars().count() >= 3 && !STOPWORDS.contains(token))
        .map(str::to_lowercase)
        .collect();
    if tokens.is_empty() {
        return Ok(entries.into_iter().take(100).collect());
    }

    let mut ranked: Vec<(usize, MemoryEntry)> = entries
        .into_iter()
        .filter_map(|entry| {
            let haystack = entry.content.to_lowercase();
            let score = tokens.iter().filter(|token| haystack.contains(token.as_str())).count();
            (score > 0).then_some((score, entry))
        })
        .collect();
    ranked.sort_by(|(score_a, entry_a), (score_b, entry_b)| {
        score_b.cmp(score_a).then_with(|| entry_b.created_at_ms.cmp(&entry_a.created_at_ms))
    });
    Ok(ranked.into_iter().take(100).map(|(_, entry)| entry).collect())
}

pub fn delete(app_data_dir: &Path, id: &str) -> Result<bool, String> {
    let mut entries = load_all(app_data_dir)?;
    let previous = entries.len();
    entries.retain(|entry| entry.id != id);
    if entries.len() == previous {
        return Ok(false);
    }
    persist(app_data_dir, &entries)?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{env, fs};

    fn temp_dir() -> PathBuf {
        env::temp_dir().join(format!("skydive-memory-{}", Uuid::new_v4()))
    }

    #[test]
    fn memory_persists_searches_and_deletes() {
        let dir = temp_dir();
        let saved = save(&dir, "Remember the blue folder for the design task").unwrap();
        assert_eq!(search(&dir, "blue folder").unwrap().len(), 1);
        assert!(delete(&dir, &saved.id).unwrap());
        assert!(search(&dir, "blue folder").unwrap().is_empty());
        let _ = fs::remove_dir_all(dir);
    }

    #[test]
    fn search_returns_partial_matches_for_long_tasks() {
        let dir = temp_dir();
        save(&dir, "Keep the blue folder in the design workspace").unwrap();
        save(&dir, "The meeting notes are in the green notebook").unwrap();
        let matches = search(&dir, "open the blue folder and check the latest design workspace").unwrap();
        assert_eq!(matches.len(), 1);
        assert!(matches[0].content.contains("blue folder"));
        let _ = fs::remove_dir_all(dir);
    }

    #[test]
    fn rejects_empty_and_oversized_memory() {
        let dir = temp_dir();
        assert!(save(&dir, "  ").is_err());
        assert!(save(&dir, &"x".repeat(MAX_CONTENT_CHARS + 1)).is_err());
        let _ = fs::remove_dir_all(dir);
    }
}
