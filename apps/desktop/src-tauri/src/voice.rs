use std::path::Path;
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext, WhisperContextParameters};

pub fn transcribe(model_path: &Path, samples: &[f32]) -> Result<String, String> {
    const MAX_AUDIO_SAMPLES: usize = 16_000 * 30;
    if samples.is_empty() || samples.len() > MAX_AUDIO_SAMPLES {
        return Err("Voice clips must be between 1 sample and 30 seconds.".to_string());
    }
    if samples.iter().any(|sample| !sample.is_finite()) {
        return Err("The audio buffer contains invalid samples.".to_string());
    }
    if !model_path.is_file() {
        return Err("The offline voice model is not installed yet.".to_string());
    }

    let context = WhisperContext::new_with_params(
        model_path,
        WhisperContextParameters::default(),
    )
    .map_err(|e| format!("Could not load the local speech model: {e}"))?;
    let mut state = context
        .create_state()
        .map_err(|e| format!("Could not initialize local speech recognition: {e}"))?;
    let mut params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
    params.set_n_threads(
        std::thread::available_parallelism()
            .map(|count| count.get())
            .unwrap_or(2)
            .min(4) as i32,
    );
    params.set_language(Some("en"));
    params.set_print_progress(false);
    params.set_print_realtime(false);
    params.set_print_timestamps(false);
    state
        .full(params, samples)
        .map_err(|e| format!("Offline speech recognition failed: {e}"))?;

    let text = state
        .as_iter()
        .map(|segment| segment.to_string())
        .collect::<Vec<_>>()
        .join(" ")
        .trim()
        .to_string();
    Ok(text)
}
