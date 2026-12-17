import json, html, os, sys
ROOT = sys.argv[1]
HEAD_ASSETS = '''<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/theme.css">
<link rel="stylesheet" href="/assets/design/legacy.css">
<script src="/assets/theme.js" defer></script>
<script src="https://app.codestroller.com/analytics.js" async></script>'''
HEADER = open(os.path.join(ROOT,'404.html')).read().split('<header',1)[1].split('</header>',1)[0]
HEADER = '<header' + HEADER + '</header>'
FOOTER = '''<footer class="cs-foot">
  <div class="foot-row"><a class="cs-brand" href="/" aria-label="Codestroller home"><span class="compass" aria-hidden="true"></span>codestroller</a><nav aria-label="Footer"><a href="/#how">How it works</a><a href="/#pricing">Pricing</a><a href="/sample-report">Sample report</a></nav></div>
  <div class="foot-more">
    <nav aria-label="Guides"><strong>Guides</strong>{guides}</nav>
    <nav aria-label="Help"><strong>Help</strong><a href="/#faq">Questions</a><a href="/#contact">Contact us</a><a href="https://app.codestroller.com/login.html">Sign in</a></nav>
    <div><strong>About</strong><p>Website checks for small businesses, done by the customers who matter to them. We visit sites the way a customer would, and never change them.</p></div>
  </div>
  <div class="foot-base"><span>© <span class="year">2026</span> <img class="sift-logo" src="/assets/logo-siftlab.svg" alt="Sift:lab" width="58" height="14">. All rights reserved.</span></div>
</footer>'''

GUIDES = json.load(open(sys.argv[2]))
guide_links = ''.join(f'<a href="/guides/{g["slug"]}">{html.escape(g["short"])}</a>' for g in GUIDES)

for g in GUIDES:
    url = f'https://codestroller.com/guides/{g["slug"]}'
    faq = {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in g["faq"]]}
    art = {"@type":"Article","headline":g["h1"],"description":g["desc"],"url":url,"mainEntityOfPage":url,
           "datePublished":"2026-12-07","dateModified":"2026-12-07","image":"https://codestroller.com/assets/og-image-dec2026.jpg",
           "author":{"@type":"Organization","name":"Codestroller","url":"https://codestroller.com/"},
           "publisher":{"@type":"Organization","name":"Codestroller","logo":{"@type":"ImageObject","url":"https://codestroller.com/assets/mark-512.png"}}}
    ld = json.dumps({"@context":"https://schema.org","@graph":[art,faq]}, ensure_ascii=False)
    faq_html = ''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q,a in g["faq"])
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(g["title"])}</title>
<meta name="description" content="{html.escape(g["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Codestroller">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{html.escape(g["h1"])}">
<meta property="og:description" content="{html.escape(g["desc"])}">
<meta property="og:image" content="https://codestroller.com/assets/og-image-dec2026.jpg">
<meta name="twitter:card" content="summary_large_image">
{HEAD_ASSETS}
<script type="application/ld+json">
{ld}
</script>
</head>
<body>
{HEADER}
<main class="guide">
  <article class="wrap guide-wrap">
    <p class="guide-kicker">Guide</p>
    <h1>{html.escape(g["h1"])}</h1>
    <p class="guide-answer">{g["answer"]}</p>
{g["body"]}
    <h2>Questions</h2>
    <div class="faq">{faq_html}</div>
    <div class="guide-cta">
      <p><strong>See it on your own site.</strong> The first check is free, takes about 15 minutes and installs nothing.</p>
      <a class="button accent" href="https://app.codestroller.com/stroll.html" data-track="guide_cta">Check my website</a>
      <a class="button" href="/sample-report">See a sample report</a>
    </div>
  </article>
</main>
{FOOTER.replace("{guides}", guide_links)}
</body>
</html>
'''
    os.makedirs(os.path.join(ROOT,'guides'), exist_ok=True)
    open(os.path.join(ROOT,'guides',g['slug']+'.html'),'w').write(page)
    print('wrote', g['slug'])
