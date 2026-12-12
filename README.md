# TIKTOK OSINT PRO — GitHub Edition

Site de consulta de informações **publicamente disponíveis** de perfis TikTok. Inclui interface web, API Node.js, exportação JSON, proteção básica contra abuso e deploy automatizado do frontend no GitHub Pages.

> **Importante:** GitHub Pages hospeda somente arquivos estáticos. Ele não executa Node.js. Para que a pesquisa funcione online, publique também a API em Render, Railway ou VPS e informe sua URL em `public/config.js`.

## 1. Rodar localmente

Requer Node.js 18+.

```bash
npm install
cp .env.example .env
npm start
```

No Windows PowerShell, use `Copy-Item .env.example .env` no lugar do `cp`.

Abra `http://localhost:3000`.

## 2. Publicar o site no GitHub Pages

1. Crie um repositório público chamado `tiktok-osint-pro`.
2. Envie todos os arquivos deste projeto para a raiz do repositório.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione `gh-pages` como branch e `/ (root)` como pasta depois da primeira execução do workflow, ou escolha **GitHub Actions** e use o workflow incluído.
6. O workflow `.github/workflows/pages.yml` publica automaticamente a pasta `public/` a cada push na branch `main`.
7. O site ficará em `https://SEU-USUARIO.github.io/tiktok-osint-pro/`.

## 3. Publicar a API (necessário para pesquisa online)

### Opção Render

1. Crie uma conta em https://render.com.
2. Escolha **New → Blueprint** e conecte este repositório.
3. O Render detectará `render.yaml` e criará o serviço Node.
4. Aguarde o deploy e copie a URL gerada, por exemplo `https://tiktok-osint-pro-api.onrender.com`.
5. Edite `public/config.js` e configure:

```js
window.OSINT_API_BASE = "https://SUA-API.onrender.com";
```

6. Faça commit e push. O GitHub Pages atualizará o site.

O plano gratuito de alguns provedores pode suspender o serviço após inatividade, causando demora na primeira consulta.

## 4. Testar a API

```bash
curl -X POST http://localhost:3000/api/lookup \
  -H "Content-Type: application/json" \
  -d '{"username":"tiktok"}'
```

Health check: `GET /api/health`.

## 5. O que a ferramenta consulta

- Nome de usuário e apelido público
- Biografia e avatar público
- Indicador de verificação
- Contagens de seguidores, seguindo, curtidas e vídeos, quando presentes
- Região/idioma, quando publicados
- Link para o perfil original
- Exportação JSON no navegador

A disponibilidade dos campos depende da página pública e pode variar. O TikTok pode alterar sua estrutura, limitar acessos ou apresentar verificação. A ferramenta não contorna login, CAPTCHA, bloqueios ou privacidade e não acessa mensagens, senhas, e-mail oculto ou dados privados.

## 6. Git pelo terminal

```bash
git init
git add .
git commit -m "TIKTOK OSINT PRO GitHub Edition"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/tiktok-osint-pro.git
git push -u origin main
```

## Aviso

Projeto independente, sem afiliação ao TikTok. Use somente para fins legítimos e respeite os termos da plataforma, a legislação aplicável e a privacidade das pessoas.

## Licença

MIT.
