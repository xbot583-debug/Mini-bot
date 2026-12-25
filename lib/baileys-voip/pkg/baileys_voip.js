export class VoipCall {
    static __wrap(ptr) {
        const obj = Object.create(VoipCall.prototype);
        obj.__wbg_ptr = ptr;
        VoipCallFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        VoipCallFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_voipcall_free(ptr, 0);
    }
    acceptVideo(fps) {
        const ret = wasm.voipcall_acceptVideo(this.__wbg_ptr, !isLikeNone(fps), isLikeNone(fps) ? 0 : fps);
        return ret;
    }
    admitWaitingUser(jid) {
        const ptr0 = passStringToWasm0(jid, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipcall_admitWaitingUser(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    get creator() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_creator(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    denyWaitingUser(jid) {
        const ptr0 = passStringToWasm0(jid, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipcall_denyWaitingUser(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    groupState() {
        const ret = wasm.voipcall_groupState(this.__wbg_ptr);
        return ret;
    }
    get id() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_id(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    get initialPeer() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_initialPeer(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    inviteParticipant(jid) {
        const ptr0 = passStringToWasm0(jid, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipcall_inviteParticipant(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    isMuted() {
        const ret = wasm.voipcall_isMuted(this.__wbg_ptr);
        return ret !== 0;
    }
    mediaConnected() {
        const ret = wasm.voipcall_mediaConnected(this.__wbg_ptr);
        return ret !== 0;
    }
    mediaStats() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_mediaStats(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    nextEvent() {
        const ret = wasm.voipcall_nextEvent(this.__wbg_ptr);
        return ret;
    }
    get peer() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_peer(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    phase() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.voipcall_phase(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        }
        finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    pullPcm() {
        const ret = wasm.voipcall_pullPcm(this.__wbg_ptr);
        return ret;
    }
    pullVideo() {
        const ret = wasm.voipcall_pullVideo(this.__wbg_ptr);
        return ret;
    }
    pushPcm(frame) {
        const ret = wasm.voipcall_pushPcm(this.__wbg_ptr, frame);
        return ret !== 0;
    }
    pushVideo(access_unit, timestamp) {
        const ret = wasm.voipcall_pushVideo(this.__wbg_ptr, access_unit, timestamp);
        return ret !== 0;
    }
    reRequestVideoUpgrade() {
        const ret = wasm.voipcall_reRequestVideoUpgrade(this.__wbg_ptr);
        return ret;
    }
    requestPeerKeyframe(immediate) {
        wasm.voipcall_requestPeerKeyframe(this.__wbg_ptr, immediate);
    }
    resumeVideo(fps) {
        const ret = wasm.voipcall_resumeVideo(this.__wbg_ptr, !isLikeNone(fps), isLikeNone(fps) ? 0 : fps);
        return ret;
    }
    ringParticipant(jid) {
        const ptr0 = passStringToWasm0(jid, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipcall_ringParticipant(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    sendReaction(emoji) {
        const ptr0 = passStringToWasm0(emoji, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipcall_sendReaction(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    setApprovalRequired(enabled) {
        const ret = wasm.voipcall_setApprovalRequired(this.__wbg_ptr, enabled);
        return ret;
    }
    setHandRaised(raised) {
        const ret = wasm.voipcall_setHandRaised(this.__wbg_ptr, raised);
        return ret;
    }
    setMuted(muted) {
        const ret = wasm.voipcall_setMuted(this.__wbg_ptr, muted);
        return ret;
    }
    setVideoFec(enabled) {
        wasm.voipcall_setVideoFec(this.__wbg_ptr, enabled);
    }
    setVideoOrientation(orientation) {
        const ret = wasm.voipcall_setVideoOrientation(this.__wbg_ptr, orientation);
        return ret;
    }
    startScreenShare(screen_share_id) {
        const ret = wasm.voipcall_startScreenShare(this.__wbg_ptr, isLikeNone(screen_share_id) ? Number.MAX_SAFE_INTEGER : (screen_share_id) >>> 0);
        return ret;
    }
    startVideo(fps) {
        const ret = wasm.voipcall_startVideo(this.__wbg_ptr, !isLikeNone(fps), isLikeNone(fps) ? 0 : fps);
        return ret;
    }
    stats() {
        const ret = wasm.voipcall_stats(this.__wbg_ptr);
        return ret;
    }
    stopScreenShare() {
        const ret = wasm.voipcall_stopScreenShare(this.__wbg_ptr);
        return ret;
    }
    stopVideo() {
        const ret = wasm.voipcall_stopVideo(this.__wbg_ptr);
        return ret;
    }
    terminate() {
        const ret = wasm.voipcall_terminate(this.__wbg_ptr);
        return ret;
    }
    videoStates() {
        const ret = wasm.voipcall_videoStates(this.__wbg_ptr);
        return ret;
    }
    waitEnded() {
        const ret = wasm.voipcall_waitEnded(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose)
    VoipCall.prototype[Symbol.dispose] = VoipCall.prototype.free;
export class VoipEngine {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        VoipEngineFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_voipengine_free(ptr, 0);
    }
    acceptGroupInvite(call_id) {
        const ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_acceptGroupInvite(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    accept(call_id, video, fps) {
        const val2 = +video;
        const val3 = +(isLikeNone(fps) ? 0 : fps);
        const ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_accept(this.__wbg_ptr, ptr0, len0, val2, !isLikeNone(fps), val3);
        return ret;
    }
    callLink(link, media, video, fps) {
        const val3 = +video;
        const val4 = +(isLikeNone(fps) ? 0 : fps);
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(link, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(media, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        }
        catch (e) {
            if (ptr1) {
                wasm.__wbindgen_free(ptr1, len1 * 1, 1);
            }
            if (ptr0) {
                wasm.__wbindgen_free(ptr0, len0 * 1, 1);
            }
            throw e;
        }
        const ret = wasm.voipengine_callLink(this.__wbg_ptr, ptr0, len0, ptr1, len1, val3, !isLikeNone(fps), val4);
        return ret;
    }
    call(peer, video, fps) {
        const val2 = +video;
        const val3 = +(isLikeNone(fps) ? 0 : fps);
        const ptr0 = passStringToWasm0(peer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_call(this.__wbg_ptr, ptr0, len0, val2, !isLikeNone(fps), val3);
        return ret;
    }
    createCallLink(media) {
        const ptr0 = passStringToWasm0(media, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_createCallLink(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    disconnect() {
        wasm.voipengine_disconnect(this.__wbg_ptr);
    }
    forget(call_id) {
        const ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.voipengine_forget(this.__wbg_ptr, ptr0, len0);
    }
    groupCallById(group, video, fps) {
        const val2 = +video;
        const val3 = +(isLikeNone(fps) ? 0 : fps);
        const ptr0 = passStringToWasm0(group, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_groupCallById(this.__wbg_ptr, ptr0, len0, val2, !isLikeNone(fps), val3);
        return ret;
    }
    groupCall(targets, group, video, fps) {
        const val2 = +video;
        const val3 = +(isLikeNone(fps) ? 0 : fps);
        var ptr0 = isLikeNone(group) ? 0 : passStringToWasm0(group, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_groupCall(this.__wbg_ptr, targets, ptr0, len0, val2, !isLikeNone(fps), val3);
        return ret;
    }
    ingest(stanza) {
        const ptr0 = passArray8ToWasm0(stanza, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_ingest(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    constructor(host) {
        const ret = wasm.voipengine_new(host);
        this.__wbg_ptr = ret;
        VoipEngineFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    preacceptGroupInvite(call_id) {
        const ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_preacceptGroupInvite(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    previewCallLink(link, media) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(link, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(media, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        }
        catch (e) {
            if (ptr1) {
                wasm.__wbindgen_free(ptr1, len1 * 1, 1);
            }
            if (ptr0) {
                wasm.__wbindgen_free(ptr0, len0 * 1, 1);
            }
            throw e;
        }
        const ret = wasm.voipengine_previewCallLink(this.__wbg_ptr, ptr0, len0, ptr1, len1);
        return ret;
    }
    rejectCall(call_id, peer, creator) {
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(peer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passStringToWasm0(creator, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len2 = WASM_VECTOR_LEN;
        }
        catch (e) {
            if (ptr2) {
                wasm.__wbindgen_free(ptr2, len2 * 1, 1);
            }
            if (ptr1) {
                wasm.__wbindgen_free(ptr1, len1 * 1, 1);
            }
            if (ptr0) {
                wasm.__wbindgen_free(ptr0, len0 * 1, 1);
            }
            throw e;
        }
        const ret = wasm.voipengine_rejectCall(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2);
        return ret;
    }
    reject(call_id) {
        const ptr0 = passStringToWasm0(call_id, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.voipengine_reject(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
}
if (Symbol.dispose)
    VoipEngine.prototype[Symbol.dispose] = VoipEngine.prototype.free;
export function install_clocks() {
    wasm.install_clocks();
}
export function setVoipLogger(sink, level) {
    const ptr0 = passStringToWasm0(level, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.setVoipLogger(isLikeNone(sink) ? 0 : addToExternrefTable0(sink), ptr0, len0);
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_boolean_get_4f1baf9a00be3c74: function (arg0) {
            const v = arg0;
            const ret = typeof (v) === 'boolean' ? v : undefined;
            return isLikeNone(ret) ? 0xFFFFFF : ret ? 1 : 0;
        },
        __wbg___wbindgen_debug_string_f249a2a76caa9a55: function (arg0, arg1) {
            const ret = debugString(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_is_function_741ff2bb612836f5: function (arg0) {
            const ret = typeof (arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function (arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_number_get_934b640d0889af78: function (arg0, arg1) {
            const obj = arg1;
            const ret = typeof (obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64((arg0 >>> 0) + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function (arg0, arg1) {
            const obj = arg1;
            const ret = typeof (obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function (arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg__wbg_cb_unref_09736879a3f67559: function (arg0) {
            arg0._wbg_cb_unref();
        },
        __wbg_apply_bfe2b07b146427e2: function () {
            return handleError(function (arg0, arg1, arg2) {
                const ret = arg0.apply(arg1, arg2);
                return ret;
            }, arguments);
        },
        __wbg_call_275b78b3b6520b92: function () {
            return handleError(function (arg0, arg1, arg2, arg3, arg4) {
                const ret = arg0.call(arg1, arg2, arg3, arg4);
                return ret;
            }, arguments);
        },
        __wbg_call_40b008ba32f73991: function () {
            return handleError(function (arg0, arg1) {
                const ret = arg0.call(arg1);
                return ret;
            }, arguments);
        },
        __wbg_call_a410eb4b59ed5965: function () {
            return handleError(function (arg0, arg1, arg2) {
                const ret = arg0.call(arg1, arg2);
                return ret;
            }, arguments);
        },
        __wbg_call_fc92fee6137d452d: function () {
            return handleError(function (arg0, arg1, arg2, arg3) {
                const ret = arg0.call(arg1, arg2, arg3);
                return ret;
            }, arguments);
        },
        __wbg_clearTimeout_113b1cde814ec762: function (arg0) {
            const ret = clearTimeout(arg0);
            return ret;
        },
        __wbg_from_eac91875c8a5ffa4: function (arg0) {
            const ret = Array.from(arg0);
            return ret;
        },
        __wbg_getRandomValues_8b6f1f663e6f188d: function () {
            return handleError(function (arg0, arg1) {
                globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
            }, arguments);
        },
        __wbg_get_2080c49015e35254: function () {
            return handleError(function (arg0, arg1) {
                const ret = Reflect.get(arg0, arg1);
                return ret;
            }, arguments);
        },
        __wbg_get_unchecked_e6325ad374eff861: function (arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_instanceof_Error_74e3cca0c4a69161: function (arg0) {
            let result;
            try {
                result = arg0 instanceof Error;
            }
            catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_Promise_59148c6049d0e3a0: function (arg0) {
            let result;
            try {
                result = arg0 instanceof Promise;
            }
            catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_Uint8Array_d7aeb0dcb3108fea: function (arg0) {
            let result;
            try {
                result = arg0 instanceof Uint8Array;
            }
            catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_length_186163212ffe79c3: function (arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_length_b03a0fabb109b1e9: function (arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_length_ff9bc46dfee04766: function (arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_message_43d8c8f1d543a349: function (arg0) {
            const ret = arg0.message;
            return ret;
        },
        __wbg_new_37eb45aaf5eeb820: function () {
            const ret = new Array();
            return ret;
        },
        __wbg_new_787b9fb330d55d78: function (arg0, arg1) {
            const ret = new Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_cd4348290afae586: function () {
            const ret = new Object();
            return ret;
        },
        __wbg_new_from_slice_b8daf545a41c6aa0: function (arg0, arg1) {
            const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_from_slice_c8184102bc38811b: function (arg0, arg1) {
            const ret = new Int16Array(getArrayI16FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_typed_e09da9dae6ee5935: function (arg0, arg1) {
            try {
                var state0 = { a: arg0, b: arg1 };
                var cb0 = (arg0, arg1) => {
                    const a = state0.a;
                    state0.a = 0;
                    try {
                        return wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined_______true_(a, state0.b, arg0, arg1);
                    }
                    finally {
                        state0.a = a;
                    }
                };
                const ret = new Promise(cb0);
                return ret;
            }
            finally {
                state0.a = 0;
            }
        },
        __wbg_now_463ac581d2fc7ea3: function () {
            const ret = Date.now();
            return ret;
        },
        __wbg_now_99d5322da72327c7: function () {
            const ret = performance.now();
            return ret;
        },
        __wbg_prototypesetcall_13162965d1fe7aa3: function (arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_prototypesetcall_f1568f53664f98db: function (arg0, arg1, arg2) {
            Int16Array.prototype.set.call(getArrayI16FromWasm0(arg0, arg1), arg2);
        },
        __wbg_push_c9f4893fc209f768: function (arg0, arg1) {
            const ret = arg0.push(arg1);
            return ret;
        },
        __wbg_queueMicrotask_1e8503a8a690f0a3: function (arg0) {
            const ret = arg0.queueMicrotask;
            return ret;
        },
        __wbg_queueMicrotask_4a1a4d8dd332373b: function (arg0) {
            queueMicrotask(arg0);
        },
        __wbg_reject_334b730b3c00849b: function (arg0) {
            const ret = Promise.reject(arg0);
            return ret;
        },
        __wbg_resolve_dbf78ab4942478b0: function (arg0) {
            const ret = Promise.resolve(arg0);
            return ret;
        },
        __wbg_setTimeout_a60d83bec06b4345: function () {
            return handleError(function (arg0, arg1) {
                const ret = setTimeout(arg0, arg1);
                return ret;
            }, arguments);
        },
        __wbg_set_2793479888329cb6: function () {
            return handleError(function (arg0, arg1, arg2) {
                const ret = Reflect.set(arg0, arg1, arg2);
                return ret;
            }, arguments);
        },
        __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function () {
            const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function () {
            const ret = typeof global === 'undefined' ? undefined : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_53bb20457401453d: function () {
            const ret = typeof self === 'undefined' ? undefined : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function () {
            const ret = typeof window === 'undefined' ? undefined : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_then_656f253a5dd7d8ea: function (arg0, arg1, arg2) {
            const ret = arg0.then(arg1, arg2);
            return ret;
        },
        __wbg_then_7ede85da03ac5cd0: function (arg0, arg1, arg2) {
            const ret = arg0.then(arg1, arg2);
            return ret;
        },
        __wbg_then_e3f7f2d365708be8: function (arg0, arg1) {
            const ret = arg0.then(arg1);
            return ret;
        },
        __wbg_voipcall_new: function (arg0) {
            const ret = VoipCall.__wrap(arg0);
            return ret;
        },
        __wbindgen_generic_0000000000000001: function (arg0, arg1) {
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_13ee6a147c6270a5___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function (arg0, arg1) {
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue______true_);
            return ret;
        },
        __wbindgen_generic_0000000000000003: function (arg0, arg1) {
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke_______true_);
            return ret;
        },
        __wbindgen_generic_0000000000000004: function (arg0) {
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000005: function (arg0, arg1) {
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function () {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./baileys_voip_bg.js": import0,
    };
}
function wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke_______true_(arg0, arg1) {
    wasm.wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke_______true_(arg0, arg1);
}
function wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue______true_(arg0, arg1, arg2) {
    wasm.wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue______true_(arg0, arg1, arg2);
}
function wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_13ee6a147c6270a5___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_13ee6a147c6270a5___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}
function wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
    wasm.wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
}
const VoipCallFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => { }, unregister: () => { } }
    : new FinalizationRegistry(ptr => wasm.__wbg_voipcall_free(ptr, 1));
const VoipEngineFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => { }, unregister: () => { } }
    : new FinalizationRegistry(ptr => wasm.__wbg_voipengine_free(ptr, 1));
function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}
const CLOSURE_DTORS = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => { }, unregister: () => { } }
    : new FinalizationRegistry(state => wasm.__wbindgen_destroy_closure(state.a, state.b));
function debugString(val) {
    switch (typeof val) {
        case 'number':
        case 'boolean':
        case 'undefined':
            return `${val}`;
        case 'string':
            return JSON.stringify(val);
        case 'bigint':
            return `${val}n`;
        case 'symbol':
            return val.description !== undefined
                ? `Symbol(${val.description})`
                : 'Symbol';
        case 'function':
            return typeof val.name === 'string' && val.name !== ''
                ? `Function(${val.name})`
                : 'Function';
        case 'object': {
            if (val === null) {
                return 'null';
            }
            if (Array.isArray(val)) {
                return '[' + Array.from(val, debugString).join(', ') + ']';
            }
            if (val instanceof Error) {
                return `${val.name}: ${val.message}\n${val.stack}`;
            }
            const toStringOutput = toString.call(val);
            const className = /\[object ([^\]]+)\]/.exec(toStringOutput)?.[1];
            if (className === undefined) {
                return toStringOutput;
            }
            if (className === 'Object') {
                try {
                    return 'Object(' + JSON.stringify(val) + ')';
                }
                catch (_) {
                    return 'Object';
                }
            }
            return className;
        }
    }
}
function getArrayI16FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getInt16ArrayMemory0().subarray(ptr / 2, ptr / 2 + len);
}
function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}
let cachedInt16ArrayMemory0 = null;
function getInt16ArrayMemory0() {
    if (cachedInt16ArrayMemory0 === null || cachedInt16ArrayMemory0.byteLength === 0) {
        cachedInt16ArrayMemory0 = new Int16Array(wasm.memory.buffer);
    }
    return cachedInt16ArrayMemory0;
}
function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}
function handleError(f, args) {
    try {
        return f.apply(this, args);
    }
    catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}
function isLikeNone(x) {
    return x === undefined || x === null;
}
function makeMutClosure(arg0, arg1, f) {
    const state = { a: arg0, b: arg1, cnt: 1 };
    const real = (...args) => {
        state.cnt++;
        const a = state.a;
        state.a = 0;
        try {
            return f(a, state.b, ...args);
        }
        finally {
            state.a = a;
            real._wbg_cb_unref();
        }
    };
    real._wbg_cb_unref = () => {
        if (--state.cnt === 0) {
            wasm.__wbindgen_destroy_closure(state.a, state.b);
            state.a = 0;
            CLOSURE_DTORS.unregister(state);
        }
    };
    CLOSURE_DTORS.register(real, state, state);
    return real;
}
function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}
function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }
    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;
    const mem = getUint8ArrayMemory0();
    let offset = 0;
    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F)
            break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);
        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }
    WASM_VECTOR_LEN = offset;
    return ptr;
}
function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}
let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}
const cachedTextEncoder = new TextEncoder();
if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}
let WASM_VECTOR_LEN = 0;
let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedInt16ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}
async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }
        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            }
            catch (e) {
                const validResponse = expectedResponseType(module.type);
                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
                }
                else {
                    throw e;
                }
            }
        }
        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    }
    else {
        const instance = await WebAssembly.instantiate(module, imports);
        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        }
        else {
            return instance;
        }
    }
    function expectedResponseType(type) {
        switch (type) {
            case 'basic':
            case 'cors':
            case 'default': return true;
        }
        return false;
    }
}
function initSync(module) {
    if (wasm !== undefined)
        return wasm;
    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({ module } = module);
        }
        else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead');
        }
    }
    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}
let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined)
        return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}
async function __wbg_init_once(module_or_path) {
    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({ module_or_path } = module_or_path);
        }
        else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead');
        }
    }
    if (module_or_path === undefined) {
        module_or_path = new URL('baileys_voip_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();
    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }
    const { instance, module } = await __wbg_load(await module_or_path, imports);
    return __wbg_finalize_init(instance, module);
}
export { initSync, __wbg_init as default };
