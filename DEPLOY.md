# GymMate — Azure Deployment Guide (Task 2)

GymMate deploys as a **single Node app**: the backend serves the built React
frontend from `backend/public`, and Socket.IO runs on the same origin. Azure App
Service gives you HTTPS automatically (satisfies the SSL/TLS requirement).

---

## A. Prepare the build (do this first, every time)

From the `gymmate` folder:

```powershell
./build-prod.ps1
```

This builds the frontend and copies it into `backend/public`. After this, the
`backend` folder is a complete, deployable app.

---

## B. Deploy to Azure App Service (preferred)

### One-time setup

1. **Enroll** in *Azure for Students* (https://azure.microsoft.com/free/students) — gives $100 credit, no card.
2. **Install the Azure CLI**: https://aka.ms/installazurecli
3. **Log in:**
   ```powershell
   az login
   ```

### Create and deploy

Pick a globally-unique app name (e.g. `gymmate-onlyfriends`).

```powershell
# 1. Resource group
az group create --name gymmate-rg --location westeurope

# 2. App Service plan (F1 = free tier)
az appservice plan create --name gymmate-plan --resource-group gymmate-rg --sku F1 --is-linux

# 3. Web app on Node 22
az webapp create `
  --resource-group gymmate-rg `
  --plan gymmate-plan `
  --name gymmate-onlyfriends `
  --runtime "NODE:22-lts"

# 4. IMPORTANT: enable WebSockets (Socket.IO needs this)
az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends --web-sockets-enabled true

# 5. Set the bot mode and enable server-side npm install
az webapp config appsettings set --resource-group gymmate-rg --name gymmate-onlyfriends --settings BOT_MODE=keyword SCM_DO_BUILD_DURING_DEPLOYMENT=true

# 6. Tell App Service how to start the app
az webapp config set --resource-group gymmate-rg --name gymmate-onlyfriends --startup-file "npm start"

# 7. Deploy the backend folder (zip deploy)
cd backend
Compress-Archive -Path * -DestinationPath ../deploy.zip -Force
cd ..
az webapp deploy --resource-group gymmate-rg --name gymmate-onlyfriends --src-path deploy.zip --type zip
```

> Do **not** zip `node_modules` — App Service runs `npm install` for you (Oryx build).
> If you prefer, exclude it: `Compress-Archive -Path server.js,package.json,public,src` etc.

### Verify

Open `https://gymmate-onlyfriends.azurewebsites.net` — you should see the chat and
get a greeting. If the greeting never appears, re-check **step 4 (WebSockets)**.

### Finish the submission

Put the live URL into `url.txt`:
```
https://gymmate-onlyfriends.azurewebsites.net
```

---

## C. Alternative: deploy from VS Code

Install the **Azure App Service** extension → sign in → right-click the `backend`
folder → *Deploy to Web App* → create new → Node 18. Then still run step 4
(enable WebSockets) and step 5 (BOT_MODE) in the portal or CLI.

---

## D. Cost & cleanup

- The **F1 free tier** costs nothing and is enough for this project.
- When you're done being graded, delete everything to save credit:
  ```powershell
  az group delete --name gymmate-rg --yes
  ```

---

## E. Bonus (Task 3)

The GitHub Models bonus engine, and its own deployment guide, live on the
`bonus` branch (`git checkout bonus`) and deploy as a separate app, per the
project's submission rules ("deploy the solution of Task 3 instead of, not in
addition to, Task 1").
