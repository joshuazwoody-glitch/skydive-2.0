# Deployment security and self-hosted lab guidance

## Important: the upstream Compose file is a historical example

The pinned upstream source contains contrib/docker/docker-compose.yml. The audited version:

- uses the Elasticsearch 5 image;
- starts the analyzer on 0.0.0.0:8082;
- does not declare API authentication or TLS in the Compose environment;
- runs the agent with privileged: true, host PID and host networking;
- mounts the Docker socket, network namespace directory and Open vSwitch database socket.

This is useful as evidence of the original architecture, but it is not a hardened production deployment. Do not expose it to the public internet or an untrusted LAN, and do not treat the legacy Elasticsearch image as a supported modern datastore.

## Safe deployment principles

1. **Use an isolated lab first.** Start with a disposable Linux VM or isolated host and test only infrastructure you own or are explicitly authorized to monitor.
2. **Keep the analyzer private.** Bind its API to loopback or a protected management network, and use firewall rules to restrict access to trusted clients and agents.
3. **Configure authentication and TLS.** Set API and cluster authentication explicitly and configure trusted certificates before allowing remote access. Do not assume an example with omitted settings is secure.
4. **Limit agent privileges.** Packet capture and namespace inspection can require elevated privileges, but do not grant every optional mount or capability by default. Enable only the probes needed for the authorized environment.
5. **Protect host sockets.** Docker and Open vSwitch sockets are sensitive host control interfaces. Mount them only when the corresponding probe is required.
6. **Protect stored traffic metadata.** Flow records can reveal internal services, endpoints and communication patterns. Restrict access, retention and exports.
7. **Back up persistent state.** Test restore procedures before changing Elasticsearch/OpenSearch versions or index mappings.
8. **Keep dependencies maintained.** The historical Elasticsearch 5 Compose service is not the datastore recommendation for a new deployment. Follow docs/DATASTORE_COMPATIBILITY.md before selecting a modern Apache-licensed OpenSearch version.

## Recommended first-run sequence

- Clone with recursive submodules and run make audit.
- Run make probe-inventory to check the expected upstream probe names.
- Build and test the core on a supported Linux environment.
- Review the upstream configuration and deployment documentation.
- Configure protected API/cluster access and TLS for the intended environment.
- Start with the smallest agent probe set and verify the collected topology before enabling additional collection.

## Platform note

A Windows checkout is suitable for reading, editing and repository management. Some upstream topology and flow probes depend on Linux facilities such as network namespaces, Netlink, packet sockets, eBPF, Open vSwitch or native libraries. Test those features with a Linux agent on a host or VM that has the required kernel support and permissions.
