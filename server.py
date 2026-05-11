#!/usr/bin/env python3
"""
清洁生产报告编制工具 - 本地服务器启动脚本
使用方法：python server.py
然后在浏览器中打开 http://localhost:8000
"""

import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8000

# 切换到脚本所在目录
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=".", **kwargs)
    
    def end_headers(self):
        # 添加CORS支持
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def main():
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print("=" * 50)
            print("  清洁生产报告编制工具 - 本地服务器")
            print("=" * 50)
            print(f"\n  服务器已启动，端口: {PORT}")
            print(f"  请在浏览器中打开: http://localhost:{PORT}")
            print("\n  按 Ctrl+C 停止服务器")
            print("=" * 50)
            
            # 自动打开浏览器
            if '--no-browser' not in sys.argv:
                webbrowser.open(f'http://localhost:{PORT}')
            
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n服务器已停止")
    except OSError as e:
        if e.errno == 98:  # 端口被占用
            print(f"\n错误: 端口 {PORT} 已被占用")
            print("请尝试使用其他端口或关闭占用该端口的程序")
        else:
            raise

if __name__ == "__main__":
    main()
