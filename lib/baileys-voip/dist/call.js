import { EventEmitter } from 'node:events';
import { CallReceiver } from './receiver.js';
import { VideoPlayer } from './video-player.js';
import { VideoReceiver } from './video-receiver.js';
export var CallStatus;
(function (CallStatus) {
    CallStatus["Offering"] = "offering";
    CallStatus["Ringing"] = "ringing";
    CallStatus["Waiting"] = "waiting";
    CallStatus["Connecting"] = "connecting";
    CallStatus["Active"] = "active";
    CallStatus["Ended"] = "ended";
})(CallStatus || (CallStatus = {}));
const userOf = (jid) => jid.replace(/:\d+@/, '@');
export class Call extends EventEmitter {
    wasm;
    direction;
    receiver;
    videoReceiver;
    current;
    player;
    videoPlayer;
    audioSubscription;
    videoSubscription;
    framesDropped = 0;
    framesBackpressured = 0;
    videoFramesDropped = 0;
    localHangup = false;
    hangingUp;
    peerReason;
    mediaClose;
    lostConnection = false;
    eventsDrained = false;
    sendingVideo;
    videoStops = 0;
    videoQueue = Promise.resolve();
    grouped;
    connected = new Map();
    sink = {
        ready: () => this.current.status === CallStatus.Active,
        writeFrame: frame => {
            const accepted = this.wasm.pushPcm(frame);
            if (!accepted)
                this.framesBackpressured++;
            return accepted;
        }
    };
    videoSink = {
        ready: () => this.current.status === CallStatus.Active && this.sendingVideo,
        writeVideoFrame: frame => {
            if (!this.wasm.pushVideo(frame.data, frame.timestamp >>> 0))
                this.videoFramesDropped++;
        }
    };
    constructor(wasm, direction, options = {}) {
        super();
        this.wasm = wasm;
        this.direction = direction;
        this.grouped = options.kind === 'group';
        this.sendingVideo = options.video ?? false;
        this.videoReceiver = new VideoReceiver({ requestKeyframe: () => this.wasm.requestPeerKeyframe(true) });
        this.receiver = new CallReceiver(() => this.peer, this.videoReceiver);
        this.current = { status: direction === 'outgoing' ? CallStatus.Offering : CallStatus.Connecting };
        void this.pumpEvents();
        void this.pumpAudio();
        void this.pumpVideo();
        void this.wasm.waitEnded().then(() => this.refresh());
    }
    get id() {
        return this.wasm.id;
    }
    get peer() {
        return this.wasm.peer;
    }
    get creator() {
        return this.wasm.creator;
    }
    get kind() {
        if (!this.grouped && this.wasm.groupState() !== undefined)
            this.grouped = true;
        return this.grouped ? 'group' : 'direct';
    }
    get isGroup() {
        return this.kind === 'group';
    }
    get state() {
        return this.current;
    }
    get status() {
        return this.current.status;
    }
    get muted() {
        return this.wasm.isMuted();
    }
    get videoEnabled() {
        return this.sendingVideo;
    }
    get videoStates() {
        return this.wasm.videoStates();
    }
    get mediaStats() {
        return this.wasm.mediaStats();
    }
    get groupState() {
        return this.wasm.groupState();
    }
    get participants() {
        return (this.groupState?.snapshot?.participants ?? []).filter(participant => participant.state === 'connected');
    }
    get waitingRoom() {
        return this.groupState?.waitingRoom ?? undefined;
    }
    subscribe(player) {
        const subscription = {};
        if (player instanceof VideoPlayer) {
            this.videoPlayer?.unsubscribe(this.videoSink);
            this.videoPlayer = player;
            this.videoSubscription = subscription;
            player.subscribe(this.videoSink);
            return {
                player,
                unsubscribe: () => {
                    if (this.videoSubscription !== subscription)
                        return;
                    player.unsubscribe(this.videoSink);
                    this.videoPlayer = undefined;
                    this.videoSubscription = undefined;
                }
            };
        }
        this.player?.unsubscribe(this.sink);
        this.player = player;
        this.audioSubscription = subscription;
        player.subscribe(this.sink);
        return {
            player,
            unsubscribe: () => {
                if (this.audioSubscription !== subscription)
                    return;
                player.unsubscribe(this.sink);
                this.player = undefined;
                this.audioSubscription = undefined;
            }
        };
    }
    async setMuted(muted) {
        await this.wasm.setMuted(muted);
    }
    async startVideo(options = {}) {
        const stops = this.videoStops;
        await this.queueVideo(() => this.wasm.startVideo(this.fps(options)));
        this.videoStarted(stops);
    }
    async acceptVideo(options = {}) {
        const stops = this.videoStops;
        await this.queueVideo(() => this.wasm.acceptVideo(this.fps(options)));
        this.videoStarted(stops);
    }
    async resumeVideo(options = {}) {
        const stops = this.videoStops;
        await this.queueVideo(() => this.wasm.resumeVideo(this.fps(options)));
        this.videoStarted(stops);
    }
    videoStarted(stops) {
        if (this.current.status === CallStatus.Ended || stops !== this.videoStops)
            return;
        this.sendingVideo = true;
        this.videoPlayer?.requestKeyframe();
    }
    async stopVideo() {
        this.videoStops++;
        this.sendingVideo = false;
        await this.queueVideo(() => this.wasm.stopVideo());
    }
    queueVideo(op) {
        const run = this.videoQueue.then(op, op);
        this.videoQueue = run.then(() => { }, () => { });
        return run;
    }
    async reRequestVideoUpgrade() {
        await this.wasm.reRequestVideoUpgrade();
    }
    async setVideoOrientation(quarterTurns) {
        await this.wasm.setVideoOrientation(quarterTurns);
    }
    requestKeyframe() {
        this.wasm.requestPeerKeyframe(true);
    }
    setVideoFec(enabled) {
        this.wasm.setVideoFec(enabled);
    }
    async invite(jid) {
        await this.wasm.inviteParticipant(jid);
        this.grouped = true;
    }
    async ring(jid) {
        await this.wasm.ringParticipant(jid);
    }
    async raiseHand(raised = true) {
        await this.wasm.setHandRaised(raised);
    }
    react(emoji) {
        this.wasm.sendReaction(emoji);
    }
    async startScreenShare(screenShareId) {
        await this.wasm.startScreenShare(screenShareId);
    }
    async stopScreenShare() {
        await this.wasm.stopScreenShare();
    }
    async setApprovalRequired(required) {
        await this.wasm.setApprovalRequired(required);
    }
    async admit(jid) {
        await this.wasm.admitWaitingUser(jid);
    }
    async deny(jid) {
        await this.wasm.denyWaitingUser(jid);
    }
    stats() {
        return {
            codec: 'mlow',
            ...this.wasm.stats(),
            framesDropped: this.framesDropped,
            framesBackpressured: this.framesBackpressured,
            videoFramesDropped: this.videoFramesDropped
        };
    }
    hangup() {
        if (this.current.status === CallStatus.Ended)
            return Promise.resolve();
        this.hangingUp ??= (async () => {
            this.localHangup = true;
            await this.wasm.terminate();
            this.end({ by: 'local' });
        })();
        return this.hangingUp;
    }
    destroy() {
        return this.hangup();
    }
    signal(action) {
        if (!this.isGroup) {
            if (action.type === 'terminate')
                this.peerReason = action.reason ?? 'terminate';
            if (action.type === 'reject' && !action.reason)
                this.peerReason = 'declined';
        }
        else if (action.type === 'terminate' && action.reason === 'group_call_ended') {
            this.peerReason = action.reason;
        }
        this.refresh();
    }
    ringing() {
        if (this.direction === 'outgoing' && this.current.status === CallStatus.Offering)
            this.setStatus(CallStatus.Ringing);
    }
    connectionLost() {
        this.lostConnection = true;
    }
    refresh() {
        if (this.current.status === CallStatus.Ended)
            return;
        const phase = this.wasm.phase();
        const groupUp = this.isGroup &&
            (this.groupState?.snapshot?.participants ?? []).filter(participant => participant.state === 'connected').length >
                1;
        if (groupUp && (phase === 'calling' || phase === 'ringing' || phase === 'connecting')) {
            return this.setStatus(CallStatus.Active);
        }
        switch (phase) {
            case 'calling':
                return this.setStatus(this.direction === 'outgoing' ? CallStatus.Offering : CallStatus.Connecting);
            case 'ringing':
                return this.setStatus(this.direction === 'outgoing' ? CallStatus.Ringing : CallStatus.Connecting);
            case 'waiting':
                return this.setStatus(CallStatus.Waiting);
            case 'connecting':
                return this.setStatus(CallStatus.Connecting);
            case 'active':
                return this.setStatus(this.wasm.mediaConnected() || this.isGroup ? CallStatus.Active : CallStatus.Connecting);
            default:
                return this.endedByEngine();
        }
    }
    fps(options) {
        if (options.fps)
            return options.fps;
        const state = this.videoPlayer?.state;
        return state && 'resource' in state ? state.resource.fps : undefined;
    }
    endedByEngine() {
        if (this.localHangup)
            return this.end({ by: 'local' });
        if (this.lostConnection)
            return this.end({ by: 'connection' });
        if (this.peerReason)
            return this.end({ by: 'peer', reason: this.peerReason });
        if (this.mediaClose)
            return this.end({ by: 'media', ...this.mediaClose });
        if (!this.eventsDrained) {
            setTimeout(() => {
                this.eventsDrained = true;
                this.refresh();
            }, 1_000).unref?.();
            return;
        }
        this.end({ by: 'peer' });
    }
    setStatus(status) {
        if (this.current.status === status)
            return;
        const previous = this.current;
        this.current = { status };
        this.emit('stateChange', previous, this.current);
        this.emit(status, previous, this.current);
    }
    end(reason) {
        if (this.current.status === CallStatus.Ended)
            return;
        const previous = this.current;
        this.current = { status: CallStatus.Ended, endReason: reason };
        this.player?.unsubscribe(this.sink);
        this.player = undefined;
        this.audioSubscription = undefined;
        this.videoPlayer?.unsubscribe(this.videoSink);
        this.videoPlayer = undefined;
        this.videoSubscription = undefined;
        this.sendingVideo = false;
        this.receiver.close();
        this.videoReceiver.close();
        this.emit('stateChange', previous, this.current);
        this.emit(CallStatus.Ended, previous, this.current);
    }
    roster(update) {
        this.grouped = true;
        const next = new Map(update.participants
            .filter(participant => participant.state === 'connected')
            .map(participant => [participant.jid, participant]));
        const previous = this.connected;
        this.connected = next;
        this.emit('rosterUpdate', update);
        for (const [jid, participant] of next) {
            if (!previous.has(jid))
                this.emit('participantJoin', participant);
        }
        for (const [jid, participant] of previous) {
            if (!next.has(jid))
                this.emit('participantLeave', participant);
        }
        this.refresh();
    }
    handle(event) {
        switch (event.type) {
            case 'mediaConnected':
                this.refresh();
                break;
            case 'closed': {
                const { reason, detail } = event;
                if (reason !== 'local') {
                    this.mediaClose = { reason: reason ?? 'unknown', detail };
                    if (!this.localHangup && !this.peerReason && !this.lostConnection)
                        this.end({ by: 'media', ...this.mediaClose });
                }
                break;
            }
            case 'relayAllocateFailed':
            case 'relayAllocateTimedOut':
            case 'mediaSetupFailed':
            case 'relayReconnectTimedOut': {
                const { code, reason } = event;
                const detail = code ?? reason;
                if (this.listenerCount('error')) {
                    const suffix = detail === undefined || detail === '' ? '' : ` (${detail})`;
                    this.emit('error', new Error(`call media failed: ${event.type}${suffix}`));
                }
                break;
            }
            case 'videoKeyframeNeeded':
                this.videoPlayer?.requestKeyframe();
                this.emit('keyframeNeeded');
                break;
            case 'peerVideoStateChanged': {
                const { source, state, upgradeRequest } = event;
                this.emit('peerVideo', state, source);
                if (upgradeRequest)
                    this.emit('videoUpgradeRequest', source);
                break;
            }
            case 'groupUpdated':
                this.roster(event.update);
                break;
            case 'waitingRoomUpdated':
                this.grouped = true;
                this.emit('waitingRoom', event.room);
                this.refresh();
                break;
            case 'handRaised': {
                const { participant, raised } = event;
                this.emit('handRaised', participant, raised);
                break;
            }
            case 'screenShareChanged': {
                const { participant, state } = event;
                this.emit('screenShare', participant, state);
                break;
            }
            case 'reaction': {
                const { participant, device, emoji, removed } = event;
                this.emit('reaction', { participant, device, emoji, removed });
                break;
            }
        }
        this.emit('debug', event);
    }
    async pumpEvents() {
        for (;;) {
            const event = (await this.wasm.nextEvent());
            if (!event)
                break;
            this.handle(event);
        }
        this.eventsDrained = true;
        this.refresh();
    }
    async pumpAudio() {
        for (;;) {
            const frame = await this.wasm.pullPcm();
            if (!frame)
                break;
            this.receiver.frame(frame);
        }
    }
    async pumpVideo() {
        for (;;) {
            const frame = (await this.wasm.pullVideo());
            if (!frame)
                break;
            const device = frame.device ?? this.peer;
            this.videoReceiver.frame({
                data: frame.data,
                keyframe: frame.keyframe,
                orientation: (frame.orientation & 3) * 90,
                sender: frame.sender ?? userOf(device),
                device,
                timestamp: frame.timestamp
            });
        }
    }
}
