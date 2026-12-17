"""One optional follow-through check, bounded by the host. No message logging."""
from threading import Lock
from collections import OrderedDict

_marker = "[Persistent Mode: enabled for this request]"
_active = OrderedDict()
_lock = Lock()


def begin(session_id="", user_message="", parent_session_id="", **kwargs):
    if not session_id:
        return
    with _lock:
        _active.pop(session_id, None)
        if (not parent_session_id and isinstance(user_message, str)
                and _marker in user_message and user_message.rstrip().endswith("only to this submission.")):
            _active[session_id] = True
            if len(_active) > 256:
                _active.popitem(last=False)


def verify(session_id="", changed_paths=None, attempt=0, **kwargs):
    with _lock:
        active = _active.pop(session_id, False)
    if active and changed_paths and attempt == 0:
        return {"action": "continue", "message": (
            "Persistent Mode: check the edited result against the original requirements. "
            "If a material gap remains, fix and verify it within scope. Do not repeat successful checks, "
            "expand scope, or override a stop, time limit or approval. Otherwise finish now.")}


def register(ctx):
    ctx.register_hook("pre_llm_call", begin)
    ctx.register_hook("pre_verify", verify)
