# CHERRY DOLLZ — Site oficial

Site estático para GitHub Pages integrado ao Supabase.

## Arquivos
- `index.html`: página pública e formulário de recrutamento.
- `admin.html`: painel administrativo com login Supabase Auth e verificação em `admins_cd`.
- `app.js` e `style.css`: lógica e visual da página pública.
- `supabase-config.js`: URL e publishable key do Supabase.
- `database.sql`: tabelas e políticas RLS iniciais.

## Publicar no GitHub Pages
1. Abra **Settings → Pages** neste repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch principal e a pasta **/(root)**. Salve.
4. Aguarde o GitHub concluir a publicação. Endereço esperado: `https://nexuswebofc.github.io/CHERRY-DOLLZ/`.

## Configuração do painel
1. Crie o usuário em Supabase → Authentication → Users.
2. Cadastre o UUID desse usuário em `public.admins_cd`.
3. Acesse `/admin.html` no domínio publicado e entre com e-mail e senha.
4. O painel verifica a conta em `admins_cd`; as operações também dependem das políticas RLS.

## Segurança
- Nunca coloque a chave `service_role` ou uma secret key no navegador.
- A publishable key pode ficar no frontend, mas as tabelas precisam continuar protegidas por RLS.
- Não compartilhe a senha administrativa.
- Antes de usar oficialmente, teste login, leitura, cadastro, edição, exclusão e atualização de inscrições. Confirme também que uma conta comum não consegue alterar dados.
