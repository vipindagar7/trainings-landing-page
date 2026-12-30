# EIT Online Trainings

Next.js 16, Tailwind CSS 4, shadcn/ui, Magic UI, GSAP, Motion and three.js. JavaScript only.

- `/` trainings page
- `/register` registration form
- `/admin` entries, course status, seats, last date and Excel export

## Run it

Use Node 22 (`nvm use`).

* [ ] 
  ```bash
  npm install
  cp .env.example .env     # then fill it in
  npm run dev              # http://localhost:3010
  ```

`.env` needs `MONGODB_URI`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`
(`openssl rand -hex 32`). Google Sheets is optional.

## Where to change things

| What                             | File                                   |
| -------------------------------- | -------------------------------------- |
| Logo, links, contact, lab photos | `lib/site.js`                        |
| Course text and dates            | `lib/courses.js`                     |
| Other page text                  | `components/site/sections.jsx`       |
| Colours                          | `app/globals.css`                    |
| 3D chocolate bar                 | `components/site/chocolate-scene.js` |
| Status, seats, last date         | `/admin`                             |

Put images in `public/images`.

## Before it goes live

1. Fill in `lib/site.js`.
2. Set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=false`. Anything still missing is then hidden.
3. Set `NEXT_PUBLIC_SITE_URL` to the real address, then build.

## Google Sheets

1. Create a sheet with a tab named `Registrations`.
2. Enable the Google Sheets API and create a service account key.
3. Share the sheet with the service account email as Editor.
4. Fill in the `GOOGLE_` values in `.env`.

New entries are added automatically with a header row. If Google is unreachable, the
entry stays in MongoDB and `/admin` shows a button to send it later. When a student moves
from interest to registration, a new row is added with the same reference number.

## Deploy on the VPS

Check that port 3010 is free first: `ss -ltnp | grep 3010`

```bash
npm ci
npm run build
pm2 start ecosystem.config.cjs && pm2 save

sudo cp nginx.conf.example /etc/nginx/sites-available/eit-online-trainings
sudo ln -s /etc/nginx/sites-available/eit-online-trainings /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d trainings.eitfaridabad.co.in
```

Admin login works only over HTTPS on the live site. After a change: `npm run build && pm2 restart eit-online-trainings`.
