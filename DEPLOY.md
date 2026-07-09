# GymMate - Deploying to Azure (Task 3 bonus)

This is the `bonus` branch: the GitHub Models engine replaces keyword
spotting for intent detection, per Task 3. Same deployable shape as the main
branch either way, one Node app where the backend serves the built frontend
and Socket.IO runs on the same port. Azure gives HTTPS automatically, which
covers the SSL/TLS requirement.

## First, build it

From the project root:

```powershell
./build-prod.ps1
```

This builds the frontend and drops it into `backend/public`, so `backend`
alone is now the whole deployable app.

## Deploying to Azure App Service

One-time setup:

1. Sign up for Azure for Students (azure.microsoft.com/free/students), $100
   credit, no card needed.
2. Install the Azure CLI (aka.ms/installazurecli).
3. `az login`

Pick a name that isn't taken yet (we used `gymmate-onlyfriends-bonus`, a
separate app from the Task 1 one):

```powershell
az group create --name gymmate-rg --location westeurope

az appservice plan create --name gymmate-plan --resource-group gymmate-rg --sku F1 --is-linux

az webapp create --resource-group gymmate-rg --plan gymmate-plan --name gymmate-onlyfriends-bonus --runtime "NODE:22-lts"

# this one matters, Socket.IO won't connect without it
az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends-bonus --web-sockets-enabled true

az webapp config appsettings set --resource-group gymmate-rg --name gymmate-onlyfriends-bonus --settings BOT_MODE=github GITHUB_TOKEN=<your-token> SCM_DO_BUILD_DURING_DEPLOYMENT=true

az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends-bonus --startup-file "npm start"

cd backend
Compress-Archive -Path * -DestinationPath ../deploy.zip -Force
cd ..
az webapp deploy --resource-group gymmate-rg --name gymmate-onlyfriends-bonus --src-path deploy.zip --type zip
```

Don't zip up `node_modules`, Azure runs `npm install` for you during
deployment.

About the token: get a **fine-grained** GitHub token at
github.com/settings/tokens, and make sure "Models" is turned on under
**Account permissions**, not repository permissions, otherwise the API just
returns a 401. Never commit the token, it only ever goes in as an App
Setting like above.

Once it's up, open `https://gymmate-onlyfriends-bonus.azurewebsites.net`, you
should get the greeting, and a real GitHub Models reply after your first
message. If you get "my workout brain is unavailable" instead, check the
WebSockets step and the token's Models permission again, those are the two
things that usually trip people up.

Put the URL in `url.txt`:

```
https://gymmate-onlyfriends-bonus.azurewebsites.net
```

## Or just use VS Code

Install the Azure App Service extension, sign in, right-click the `backend`
folder, Deploy to Web App, pick Node 22. You'll still need to turn on
WebSockets and set `BOT_MODE` + `GITHUB_TOKEN` afterwards through the portal
or CLI.

## Cleaning up

The free F1 tier doesn't cost anything, so there's no rush, but once
everything's graded:

```powershell
az group delete --name gymmate-rg --yes
```
