import { Buffer } from 'node:buffer';
import { openRelay, RELAY_CHANNEL_LABEL, RELAY_CHANNEL_OPTIONS } from './connection.js';
import { buildRelayAnswerSdp } from './sdp.js';
const SHED_ALL_BYTES = 120_000;
export function createNodeDatachannelDialer(options = {}) {
    return (endpoint, events) => {
        let peer;
        return openRelay(events, options, async (connection) => {
            let native;
            try {
                const packageName = 'node-datachannel';
                native = await import(packageName);
            }
            catch {
                connection.fail('Could not load node-datachannel. Install it to use the Node relay dialer.');
                return;
            }
            if (connection.closed)
                return;
            const pc = new native.PeerConnection('baileys-voip-relay', { iceServers: [], disableAutoNegotiation: true });
            peer = pc;
            pc.onStateChange(state => {
                if (state === 'failed')
                    connection.fail('Relay peer connection failed');
                if (state === 'closed')
                    connection.close();
            });
            pc.onIceStateChange(state => {
                if (state === 'failed')
                    connection.fail('Relay ICE connection failed');
            });
            const channel = pc.createDataChannel(RELAY_CHANNEL_LABEL, { ...RELAY_CHANNEL_OPTIONS, unordered: true });
            const stats = { sentPackets: 0, sentBytes: 0, shedAll: 0, maxBacklog: 0 };
            let report;
            channel.onOpen(() => {
                if (options.onSendStats) {
                    const onSendStats = options.onSendStats;
                    report = setInterval(() => {
                        onSendStats({ ...stats });
                        Object.assign(stats, { sentPackets: 0, sentBytes: 0, shedAll: 0, maxBacklog: 0 });
                    }, 5000);
                    report.unref?.();
                }
                connection.open(packet => {
                    if (!channel.isOpen())
                        return;
                    const backlog = channel.bufferedAmount();
                    if (backlog > stats.maxBacklog)
                        stats.maxBacklog = backlog;
                    if (backlog > SHED_ALL_BYTES)
                        return void stats.shedAll++;
                    stats.sentPackets++;
                    stats.sentBytes += packet.byteLength;
                    try {
                        channel.sendMessageBinary(Buffer.from(packet.buffer, packet.byteOffset, packet.byteLength));
                    }
                    catch (error) {
                        if (channel.isOpen())
                            throw error;
                    }
                }, () => channel.bufferedAmount());
            });
            channel.onClosed(() => {
                clearInterval(report);
                connection.close();
            });
            channel.onError(() => connection.fail('Relay data channel failed'));
            channel.onMessage(message => {
                if (typeof message !== 'string') {
                    connection.packet(message instanceof ArrayBuffer ? new Uint8Array(message) : message);
                }
            });
            pc.onLocalDescription(sdp => {
                if (connection.closed)
                    return;
                try {
                    pc.setRemoteDescription(buildRelayAnswerSdp(sdp, endpoint), 'answer');
                }
                catch {
                    connection.fail('Could not negotiate the relay connection');
                }
            });
            pc.setLocalDescription('offer');
        }, () => peer?.close());
    };
}
