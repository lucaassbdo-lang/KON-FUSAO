"""Prepara a referência original em pasta temporária com uma ficha de teste."""
import os
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

repo = Path(__file__).resolve().parents[2]
with TemporaryDirectory() as temporario:
    subprocess.run(
        ["unzip", "-q", str(repo / "referencia-original/KON-FUSAO-main.zip"), "-d", temporario],
        check=True,
    )
    raiz = Path(temporario) / "KON-FUSAO-main"
    fonte = raiz / "fonte"

    def ler(nome):
        return (fonte / nome).read_text(encoding="utf-8")

    app = ler("app.js").rstrip()
    preparo = Path(__file__).with_name("cenario-original.js").read_text(encoding="utf-8")
    codigo = "\n".join([
        ler("data.js"), ler("motor.js"), ler("mesa.js"), app[:-1],
        *(ler(f"extra{i}.js") for i in ["", 2, 3, 4, 5, 6]), ler("calc.js"), preparo, "}",
    ])
    pagina = ler("shell.html").replace("/*CSS*/", ler("style.css")).replace("/*JS*/", codigo)
    (raiz / "auditoria.html").write_text(pagina, encoding="utf-8")
    porta = int(os.environ.get("PORTA_ORIGINAL", "4330"))
    with ThreadingHTTPServer(("127.0.0.1", porta), partial(SimpleHTTPRequestHandler, directory=raiz)) as servidor:
        print(f"Referência original em http://127.0.0.1:{porta}/auditoria.html", flush=True)
        servidor.serve_forever()
