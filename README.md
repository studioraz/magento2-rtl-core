# RTL core for Magento 2

Locale direction (`Service\LocaleDirection`) and CSS mirroring (`Api\CssFlipperInterface`). No visible effect on its own.

Mirroring uses [RTLCSS](https://rtlcss.com), bundled in `bin/flip.js`. The machine that builds static content, or serves
the admin in developer mode, needs Node.js 18 or later. No npm install is needed.

## Changing the engine

Edit `bin/src/flip.js`, then rebuild and test:

```bash
npm install --no-save rtlcss@4.6.0 esbuild
npx esbuild bin/src/flip.js --bundle --platform=node --target=node18 --legal-comments=inline --outfile=bin/flip.js
node --test bin/src/flip.test.js
```

## License

MIT, see `LICENSE`. Licences of the packages bundled in `bin/flip.js` are in `bin/THIRD-PARTY-LICENSES.txt`.
