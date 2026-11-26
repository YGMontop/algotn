const e=String.raw`
import sys, builtins, traceback, json

class _Out:
    def __init__(self, limit):
        self.parts = []
        self.n = 0
        self.limit = limit
    def write(self, s):
        s = str(s)
        self.n += len(s)
        if self.n > self.limit:
            raise RuntimeError("Sortie trop longue (limite : %d caractères). Boucle infinie avec print ?" % self.limit)
        self.parts.append(s)
        return len(s)
    def flush(self):
        pass
    def isatty(self):
        return False

def _algotn_run(code, inputs, echo, limit):
    out = _Out(limit)
    old = (sys.stdout, sys.stderr, builtins.input)
    queue = list(inputs)
    pos = [0]
    def fake_input(prompt=""):
        if echo:
            out.write(str(prompt))
        if pos[0] >= len(queue):
            raise EOFError("input() n'a plus de valeur : ajoute des lignes dans le panneau « Entrée ».")
        v = queue[pos[0]]
        pos[0] += 1
        if echo:
            out.write(v + "\n")
        return v
    res = {"error": None, "line": None, "etype": None}
    sys.stdout = out
    sys.stderr = out
    builtins.input = fake_input
    try:
        ns = {"__name__": "__main__", "__builtins__": builtins}
        exec(compile(code, "<exercice>", "exec"), ns)
    except SystemExit:
        pass
    except BaseException as e:
        line = None
        if isinstance(e, SyntaxError):
            line = e.lineno
            msg = "%s : %s" % (type(e).__name__, e.msg)
        else:
            tb = e.__traceback__
            while tb is not None:
                if tb.tb_frame.f_code.co_filename == "<exercice>":
                    line = tb.tb_lineno
                tb = tb.tb_next
            msg = "%s : %s" % (type(e).__name__, e)
        res["error"] = msg
        res["line"] = line
        res["etype"] = type(e).__name__
    finally:
        sys.stdout, sys.stderr, builtins.input = old
    res["stdout"] = "".join(out.parts)
    return json.dumps(res)
`;let t=null;async function n(n){t=await(await import(
/* @vite-ignore */
n+`pyodide.mjs`)).loadPyodide({indexURL:n}),await t.loadPackage(`numpy`),t.runPython(`import numpy`),t.runPython(e)}self.onmessage=async e=>{let r=e.data;try{if(r.type===`init`)await n(r.base),self.postMessage({type:`ready`});else if(r.type===`run`){let e=t.globals.get(`_algotn_run`),n=e(r.code,r.inputs,r.echo,r.limit);e.destroy?.(),self.postMessage({type:`result`,id:r.id,result:JSON.parse(n)})}}catch(e){self.postMessage({type:`fatal`,id:r.id,message:String(e?.message??e)})}};