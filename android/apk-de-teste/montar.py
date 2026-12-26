"""Monta o APK de teste sem Android SDK, só com o Apktool (https://apktool.org).
Uso: python3 montar.py apktool.jar saida.apk      Requer: Java e pip install cryptography
O caminho normal é o Gradle (../README). Os arquivos smali aqui equivalem ao Java de app/src/main/java,
menos o aviso de atualização (Ponte.atualizar e ArquivoApk), que só existe no APK montado pelo Gradle."""
import sys, shutil, subprocess, tempfile, zipfile, struct, hashlib, pathlib, re
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12
aqui = pathlib.Path(__file__).resolve().parent; andr = aqui.parent; jogo = andr.parent / 'jogo'
apktool, saida = sys.argv[1:3]
g = (andr / 'app/build.gradle').read_text()
v = lambda k: re.search(k + r"\s+'?([\w.]+)'?", g).group(1)
mv = re.search(r"versao: '(\d+)\.(\d+)\.(\d+)'", (jogo / 'js/nucleo/config.js').read_text())   # a versão vem do config.js, como no Gradle
versao = '.'.join(mv.groups()); codigo = int(mv[1]) * 10000 + int(mv[2]) * 100 + int(mv[3])
with tempfile.TemporaryDirectory() as t:
    t = pathlib.Path(t); d = t / 'p'; shutil.copytree(aqui / 'smali', d / 'smali'); shutil.copytree(andr / 'app/src/main/res', d / 'res'); shutil.copytree(jogo, d / 'assets')
    m = (andr / 'app/src/main/AndroidManifest.xml').read_text().replace('<manifest ', f'<manifest package="{v("applicationId")}" ', 1).replace('".MainActivity"', f'"{v("applicationId")}.MainActivity"')
    (d / 'AndroidManifest.xml').write_text(m)
    (d / 'apktool.yml').write_text(f"version: 2.12.1\napkFileName: x.apk\nusesFramework:\n  ids:\n  - 1\nsdkInfo:\n  minSdkVersion: {v('minSdk')}\n  targetSdkVersion: {v('targetSdk')}\npackageInfo:\n  forcedPackageId: 127\nversionInfo:\n  versionCode: {codigo}\n  versionName: {versao}\ndoNotCompress:\n- resources.arsc\n")
    subprocess.run(['java', '-jar', apktool, 'b', '-f', '-p', str(t / 'fw'), str(d), '-o', str(t / 'b.apk')], check=True)
    # regrava o zip com resources.arsc sem compressão e alinhado em 4 bytes (exigência do Android 11+)
    with zipfile.ZipFile(t / 'b.apk') as e, zipfile.ZipFile(t / 'a.apk', 'w') as s:
        for n in sorted(e.namelist()):
            if n.endswith('/') or n.startswith('META-INF/'): continue
            zi = zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)); zi.external_attr = 0o644 << 16
            zi.compress_type = zipfile.ZIP_STORED if n == 'resources.arsc' or n.endswith(('.png', '.woff2')) else zipfile.ZIP_DEFLATED
            if zi.compress_type == zipfile.ZIP_STORED:
                pos = s.fp.tell() + 30 + len(n.encode()) + 4; pad = -pos % 4; zi.extra = struct.pack('<HH', 0xD935, pad) + b'\0' * pad
            s.writestr(zi, e.read(n))
    dados = (t / 'a.apk').read_bytes()
# Assinatura APK v2 (https://source.android.com/docs/security/features/apksigning/v2)
chave, cert, _ = pkcs12.load_key_and_certificates((andr / 'teste.keystore').read_bytes(), b'android')
eocd = dados.rindex(b'PK\5\6'); cd = struct.unpack('<I', dados[eocd + 16:eocd + 20])[0]
partes = [dados[:cd], dados[cd:eocd], dados[eocd:]]; u32 = lambda n: struct.pack('<I', n); lp = lambda b: u32(len(b)) + b
bl = [p[i:i + 2**20] for p in partes for i in range(0, len(p), 2**20)]
dig = hashlib.sha256(b'\x5a' + u32(len(bl)) + b''.join(hashlib.sha256(b'\xa5' + u32(len(b)) + b).digest() for b in bl)).digest()
ALG = u32(0x0103); der = cert.public_bytes(serialization.Encoding.DER)
pub = cert.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
assinado = lp(lp(ALG + lp(dig))) + lp(lp(der)) + lp(b'')
ass = chave.sign(assinado, padding.PKCS1v15(), hashes.SHA256())
valor = lp(lp(lp(assinado) + lp(lp(ALG + lp(ass))) + lp(pub)))
par = struct.pack('<QI', len(valor) + 4, 0x7109871a) + valor
tam = len(par) + 24; bloco = struct.pack('<Q', tam) + par + struct.pack('<Q', tam) + b'APK Sig Block 42'
fim = bytearray(partes[2]); fim[16:20] = u32(cd + len(bloco))
pathlib.Path(saida).write_bytes(partes[0] + bloco + partes[1] + bytes(fim)); print('APK pronto:', saida, pathlib.Path(saida).stat().st_size // 1024, 'KB')
