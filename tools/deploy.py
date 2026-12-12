#!/usr/bin/env python3
"""把当前目录的站点文件同步到线上服务器。

用法（在项目根目录执行）：
    python tools/deploy.py

密码从环境变量 BLOG_SSH_PASS 读取；没设的话会提示输入，不会写进文件。
依赖：pip install paramiko
"""

import os
import re
import sys
import tarfile
import tempfile
import time

try:
    import paramiko
except ImportError:
    sys.exit("需要 paramiko：pip install paramiko")

HOST = "154.219.117.60"
PORT = 22
USER = "root"
REMOTE_ROOT = "/var/www/blog"
REMOTE_TMP = "/tmp/blog-deploy.tar.gz"

# 只上传站点本身，preview / README / tools 都不需要
INCLUDE = ["index.html", "posts.html", "post.html", "assets", "posts"]
HTML_FILES = ("index.html", "posts.html", "post.html")


def bump_asset_version():
    """每次部署自动更新 ?v=，避免浏览器继续用旧缓存。"""
    ver = time.strftime("%Y%m%d%H%M")
    pattern = re.compile(r'(assets/(?:css|js)/[^"?\' ]+)\?v=[^"\' ]*')
    for name in HTML_FILES:
        with open(name, encoding="utf-8") as fh:
            html = fh.read()
        html = pattern.sub(r"\1?v=" + ver, html)
        with open(name, "w", encoding="utf-8") as fh:
            fh.write(html)
    print("资源版本号:", ver)


def make_tar(path):
    with tarfile.open(path, "w:gz") as tar:
        for item in INCLUDE:
            if os.path.exists(item):
                tar.add(item)
            else:
                print("跳过不存在的路径:", item)


def main():
    password = os.environ.get("BLOG_SSH_PASS")
    if not password:
        import getpass
        password = getpass.getpass("服务器密码: ")

    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(here)

    bump_asset_version()

    tmp = tempfile.NamedTemporaryFile(suffix=".tar.gz", delete=False)
    tmp.close()
    make_tar(tmp.name)

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(HOST, port=PORT, username=USER, password=password,
                   timeout=20, banner_timeout=20, auth_timeout=20,
                   look_for_keys=False, allow_agent=False)

    try:
        sftp = client.open_sftp()
        sftp.put(tmp.name, REMOTE_TMP)
        sftp.close()

        cmd = (
            "set -e; "
            f"mkdir -p {REMOTE_ROOT}/posts; "
            f"rm -f {REMOTE_ROOT}/posts/*.md; "  # 先清旧文章，删除才能同步
            f"tar -xzf {REMOTE_TMP} -C {REMOTE_ROOT}; "
            f"chown -R www-data:www-data {REMOTE_ROOT}; "
            f"rm -f {REMOTE_TMP}; "
            "nginx -t >/dev/null 2>&1 && systemctl reload nginx; "
            f"echo OK $(du -sh {REMOTE_ROOT} | cut -f1)"
        )
        _, stdout, stderr = client.exec_command(cmd, timeout=120)
        out = stdout.read().decode("utf-8", "replace").strip()
        err = stderr.read().decode("utf-8", "replace").strip()
        print(out or "(no output)")
        if err:
            print("[stderr]", err[:500])
    finally:
        client.close()
        os.unlink(tmp.name)


if __name__ == "__main__":
    main()
