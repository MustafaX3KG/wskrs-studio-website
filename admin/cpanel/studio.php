<?php
declare(strict_types=1);
ini_set('display_errors', '0');
umask(0077);
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Content-Type: application/json');
set_exception_handler(function ($error) {
    error_log('Studio request failed at line '.$error->getLine());
    fail(500);
});
function fail(int $code) {
    http_response_code($code);
    exit('{}');
}
function loadJson(string $name) {
    return json_decode(file_get_contents($name), true, 512, JSON_THROW_ON_ERROR);
}
function saveFile(string $name, string $bytes) {
    if (file_put_contents($name, $bytes) !== strlen($bytes)) fail(500);
}
function cloud(string $path, bool $post=false): string {
    global $config, $auth;
    $curl = curl_init($config['url'].$path);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>20,
        CURLOPT_HTTPHEADER=>['apikey: '.$config['key'], 'Authorization: '.$auth, 'Content-Type: application/json'],
    ]);
    if ($post) curl_setopt($curl, CURLOPT_POSTFIELDS, '{}');
    $bytes = curl_exec($curl);
    $code = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    if (in_array($code, [401,403], true)) fail(403);
    if ($bytes === false || $code !== 200) fail(502);
    return $bytes;
}
function draft(string $fields) {
    $rows = json_decode(cloud('/rest/v1/studio_drafts?id=eq.website&select='.$fields), true, 512, JSON_THROW_ON_ERROR);
    return $rows[0] ?? fail(409);
}
function projectContent(array $draft, string $dir): array {
    global $config;
    $out = [];
    $media = [];
    foreach ($config['fields'] as $section=>$names) {
        $optional = in_array($section, $config['optional'], true);
        if ($optional && !isset($draft[$section])) continue;
        $rows = $draft[$section] ?? null;
        if (!is_array($rows) || (!$rows && !$optional)) fail(422);
        $out[$section] = [];
        foreach ($rows as $row) {
            $clean = [];
            foreach (explode(' ', $names) as $field) {
                if (!isset($row[$field]) && in_array($field,['imdb','trailer','snippet','agency','instagram'],true)) continue;
                $value = $row[$field] ?? '';
                if (!is_string($value)) fail(422);
                $clean[$field] = $value;
            }
            $image = $clean['image'] ?? '';
            if (preg_match('~^media:([a-f0-9-]{36}/[a-f0-9-]{36}\.(?:jpg|png|gif|webp))$~iD', $image, $m)) {
                if (!isset($media[$image])) {
                    $bytes = cloud('/storage/v1/object/authenticated/studio-media/'.$m[1]);
                    $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
                    if (strlen($bytes)>10485760 || !in_array($mime,['image/jpeg','image/png','image/webp','image/gif'],true)) fail(422);
                    $id = bin2hex(random_bytes(16));
                    saveFile($dir.'/'.$id, $bytes);
                    $media[$image] = '/studio-media/'.$id;
                }
                $clean['image'] = $media[$image];
            } elseif ($image !== '' && (!preg_match('~^/assets/wskrs/[\w./-]+$~D',$image) || strpos($image,'..')!==false || !is_file(__DIR__.$image))) fail(422);
            $out[$section][] = $clean;
        }
    }
    $slugs = [];
    foreach ($out['Projects'] as $film) {
        $slug = $film['slug'];
        if (!preg_match('/^[a-z0-9-]+$/iD',$slug) || isset($slugs[$slug]) || !trim($film['title']) || !$film['image']) fail(422);
        $slugs[$slug] = true;
    }
    foreach (['Featured films','Awards','Film gallery'] as $group)
        foreach ($out[$group] ?? [] as $row) if (!isset($slugs[$row['slug']])) fail(422);
    return $out;
}

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];
if ($_SERVER['HTTP_HOST'] !== 'preview.wskrs.studio' || $path === '/studio.php') fail(404);
if ($path === '/admin/' || $path === '/admin') {
    header('Content-Type: text/html; charset=utf-8');
    exit('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WSKRS Studio dashboard</title><link rel="stylesheet" href="/studio-static/dashboard.css"><div id="root"></div><script type="module" src="/studio-static/dashboard.js"></script>');
}
$root = dirname(__DIR__,2).'/wskrs-releases';
$current = $root.'/current.json';
function active() {
    global $current;
    return is_file($current) ? loadJson($current) : ['id'=>'initial','revision'=>11,'at'=>gmdate('c',filemtime(__DIR__.'/index.html')),'archive'=>[]];
}
if ($path !== '/api/status' && $path !== '/api/publish') {
    $id = active()['id'];
    if (preg_match('~^/studio-media/([a-f0-9]{32})$~D',$path,$m)) {
        $file = $root.'/'.$id.'/'.$m[1];
        if (!is_file($file)) fail(404);
        header('Content-Type: '.(new finfo(FILEINFO_MIME_TYPE))->file($file));
        readfile($file);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    if ($id === 'initial') { readfile(__DIR__.'/index.html'); exit; }
    $data = file_get_contents($root.'/'.$id.'/content.json');
    if (!$data) fail(500);
    echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content=""><title>WSKRS Studio</title><link rel="stylesheet" href="/studio-static/site.css"><div id="site"></div><script>window.isRelease=true;window.art={};window.studioDraft=', $data, '</script><script type="module" src="/studio-static/site.js"></script>';
    exit;
}
if ($method !== ($path === '/api/status' ? 'GET' : 'POST')) fail(405);
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer [A-Za-z0-9._-]+$/D',$auth)) fail(403);
$config = loadJson($root.'/config.json');
if (trim(cloud('/rest/v1/rpc/is_studio_editor',true)) !== 'true') fail(403);
if ($path === '/api/status') exit(json_encode(active()));
$lock = fopen($root.'/publish.lock','c');
if (!$lock || !flock($lock,LOCK_EX|LOCK_NB)) fail(409);
$old = active();
if (($_SERVER['HTTP_X_CURRENT_RELEASE'] ?? '') !== $old['id']) fail(409);
$snapshot = draft('revision,content');
$revision = $snapshot['revision'];
if ((string)$revision !== ($_SERVER['HTTP_X_STUDIO_REVISION'] ?? '')) fail(409);
$archive = $old['archive'];
unset($old['archive']);
array_unshift($archive,$old);
$restore = $_SERVER['HTTP_X_RESTORE_RELEASE'] ?? '';
if ($restore !== '') {
    $index = array_search($restore,array_column($archive,'id'),true);
    if (!$index || ($restore !== 'initial' && !is_file($root.'/'.$restore.'/content.json'))) fail(404);
    $next = $archive[$index];
    array_splice($archive,$index,1);
} else {
    $id = bin2hex(random_bytes(16));
    $dir = $root.'/'.$id;
    if (!mkdir($dir,0700)) fail(500);
    $content = projectContent($snapshot['content'],$dir);
    saveFile($dir.'/content.json',json_encode($content, JSON_HEX_TAG|JSON_THROW_ON_ERROR));
    $next = ['id'=>$id,'revision'=>$revision,'at'=>gmdate('c')];
}
if (draft('revision')['revision'] !== $revision) fail(409);
$next['archive'] = $archive;
$json = json_encode($next,JSON_THROW_ON_ERROR);
saveFile($current.'.tmp',$json);
if (!rename($current.'.tmp',$current)) fail(500);
echo $json;
