# GymMate - Deploying to Azure (Task 2)

> Want a **free** container host instead (Koyeb / Render / Fly.io)? See
> [`DEPLOY-KOYEB.md`](DEPLOY-KOYEB.md) - it uses the root `Dockerfile` and
> skips the `build-prod.ps1` step.

GymMate runs as one Node app: the backend serves the built frontend itself,
and Socket.IO runs on the same port. Azure gives HTTPS automatically, which
covers the SSL/TLS requirement without any extra setup.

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

Pick a name that isn't taken yet (we used `gymmate-onlyfriends`):

```powershell
az group create --name gymmate-rg --location westeurope

az appservice plan create --name gymmate-plan --resource-group gymmate-rg --sku F1 --is-linux

az webapp create --resource-group gymmate-rg --plan gymmate-plan --name gymmate-onlyfriends --runtime "NODE:22-lts"

# this one matters, Socket.IO won't connect without it
az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends --web-sockets-enabled true

az webapp config appsettings set --resource-group gymmate-rg --name gymmate-onlyfriends --settings BOT_MODE=keyword SCM_DO_BUILD_DURING_DEPLOYMENT=true

az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends --startup-file "npm start"

cd backend
Compress-Archive -Path * -DestinationPath ../deploy.zip -Force
cd ..
az webapp deploy --resource-group gymmate-rg --name gymmate-onlyfriends --src-path deploy.zip --type zip
```

Don't zip up `node_modules`, Azure runs `npm install` for you during
deployment (that's what `SCM_DO_BUILD_DURING_DEPLOYMENT` is for).

Once it's up, open `https://gymmate-onlyfriends.azurewebsites.net`, you
should get the greeting right away. If nothing happens, double-check the
WebSockets step above, that's the one that's easy to miss.

Put the URL in `url.txt`:

```
https://gymmate-onlyfriends.azurewebsites.net
```

## Or just use VS Code

Install the Azure App Service extension, sign in, right-click the `backend`
folder, Deploy to Web App, pick Node 22. You'll still need to turn on
WebSockets and set `BOT_MODE` afterwards through the portal or CLI.

## Cleaning up

The free F1 tier doesn't cost anything, so there's no rush, but once
everything's graded:

```powershell
az group delete --name gymmate-rg --yes
```

## About the bonus

The GitHub Models engine, and its own deployment notes, live on the `bonus`
branch and deploy as a separate app - the rules say to deploy Task 3 instead
of Task 1, not alongside it.
