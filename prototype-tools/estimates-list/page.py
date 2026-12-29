"""Wraps the bundle into one HTML file with the app's fonts (same family names as the app registers) and the Ionicons font."""
import base64, os, sys
SP = '/tmp/claude-0/s/636486737165/scratchpad'; NM = SP + '/rnweb/node_modules'
out = sys.argv[1] if len(sys.argv) > 1 else '../../estimates-list-preview.html'
fonts = [(f[:-6], '../client-view/fonts/' + f, 'woff2') for f in sorted(os.listdir('../client-view/fonts')) if f.endswith('.woff2')]
fonts += [('Inter_500Medium', NM + '/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf', 'truetype'),
          ('IBMPlexMono_400Regular', NM + '/@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf', 'truetype'),
          ('Fraunces_700Bold', NM + '/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf', 'truetype'),
          ('Ionicons', NM + '/react-native-vector-icons/Fonts/Ionicons.ttf', 'truetype')]
ff = ''.join("@font-face{font-family:'%s';src:url(data:font/%s;base64,%s) format('%s')}\n" % (n, 'woff2' if k == 'woff2' else 'ttf', base64.b64encode(open(p, 'rb').read()).decode(), k) for n, p, k in fonts)
FA = SP + '/fa/node_modules/@fortawesome/fontawesome-free'  # 6.5.2, the version app/+html.tsx loads
fa_css = open(FA + '/css/fontawesome.min.css').read() + open(FA + '/css/solid.min.css').read()
fa_css = fa_css.replace('url(../webfonts/fa-solid-900.woff2)', 'url(data:font/woff2;base64,' + base64.b64encode(open(FA + '/webfonts/fa-solid-900.woff2', 'rb').read()).decode() + ')')
import re
fa_css = re.sub(r',?url\(../webfonts/fa-solid-900\.ttf\) format\("truetype"\)', '', fa_css)
js = open(SP + '/rnweb/bundle.js').read().replace('</script', '<\\/script')
html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{sys.argv[2] if len(sys.argv) > 2 else 'List pages — preview'}</title>
<style>{fa_css}\n{ff}html,body,#app{{margin:0;padding:0;height:100%}}*{{box-sizing:border-box}}</style></head><body><div id="app"></div><script>{js}</script></body></html>"""
open(out, 'w').write(html); print('wrote', out, len(html), 'bytes')
