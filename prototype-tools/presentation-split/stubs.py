import sys, types
sys.dont_write_bytecode = True
def mod(name, **attrs):
    m = types.ModuleType(name); m.__dict__.update(attrs); sys.modules[name] = m; return m
class HTML:
    def __init__(self, string=None, **k): self.s = string
    def write_pdf(self, *a, **k): return self.s
mod("weasyprint", HTML=HTML)
class _Any:
    def __init__(self, *a, **k): pass
    def __getattr__(self, n): return _Any()
    def __call__(self, *a, **k): return _Any()
mm = mod("motor"); ma = mod("motor.motor_asyncio")
ma.__getattr__ = lambda n: _Any
mod("database", db=_Any(), client=_Any())
sys.path.insert(0, "/home/user/the-newest-update-of-pthq/backend")
