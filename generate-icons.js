const fs = require('fs');
const path = require('path');

const iconHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Gerador de Ícones EcoSelo</title>
</head>
<body>
    <h1>Ícones do PWA</h1>
    <p>Para gerar os ícones, você pode:</p>
    <ol>
        <li>Usar uma ferramenta online como <a href="https://realfavicongenerator.net/">RealFaviconGenerator</a></li>
        <li>Criar manualmente imagens 192x192 e 512x512 pixels com o logo/ícone do EcoSelo</li>
        <li>Usar um gerador de ícones PWA</li>
    </ol>
    <p>Os ícones devem ser salvos como:</p>
    <ul>
        <li>public/icon-192.png (192x192 pixels)</li>
        <li>public/icon-512.png (512x512 pixels)</li>
    </ul>
    <p>Para uma PoC rápida, você pode usar qualquer imagem verde/sustentável como placeholder.</p>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'generate-icons.html'), iconHTML);

console.log('Arquivo generate-icons.html criado com instruções.');
console.log('\nNOTA: Para uma PoC funcional, você precisa criar os ícones:');
console.log('- public/icon-192.png (192x192px)');
console.log('- public/icon-512.png (512x512px)');
console.log('\nVocê pode usar qualquer imagem verde como placeholder por enquanto.');


