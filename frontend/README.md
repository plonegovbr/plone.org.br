# Plone Brasil (@plonegovbr/site)

Site da comunidade brasileira de Plone

[![npm](https://img.shields.io/npm/v/@plonegovbr/site)](https://www.npmjs.com/package/@plonegovbr/site)
[![](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plonegovbr.github.io/site/)
[![CI](https://github.com/plonegovbr/plone.org.br/actions/workflows/main.yml/badge.svg)](https://github.com/plonegovbr/plone.org.br/actions/workflows/main.yml)


## Features

<!-- List your awesome features here -->

## Installation

To install your project, you must choose the method appropriate to your version of Volto.


### Volto 18 and later

Add `@plonegovbr/site` to your `package.json`.

```json
"dependencies": {
    "@plonegovbr/site": "*"
}
```

Add `@plonegovbr/site` to your `volto.config.js`.

```javascript
const addons = ['@plonegovbr/site'];
```

If this package provides a Volto theme, and you want to activate it, then add the following to your `volto.config.js`.

```javascript
const theme = '@plonegovbr/site';
```

### Volto 17 and earlier

Create a new Volto project.
You can skip this step if you already have one.

```
npm install -g yo @plone/generator-volto
yo @plone/volto my-volto-project --addon @plonegovbr/site
cd my-volto-project
```

Add `@plonegovbr/site` to your `package.json`.

```JSON
"addons": [
    "@plonegovbr/site"
],

"dependencies": {
    "@plonegovbr/site": "*"
}
```

Download and install the new add-on.

```
yarn install
```

Start Volto.

```
yarn start
```

## Test installation

Visit http://localhost:3000/ in a browser, login, and check the awesome new features.


## Development

The development of this add-on is done in isolation using pnpm workspaces, the latest `mrs-developer`, and other Volto core improvements.
For these reasons, it only works with pnpm and Volto 18.


### Prerequisites ✅

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js and pnpm](https://6.docs.plone.org/install/create-project.html#node-js) 24
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)

### Installation 🔧

1.  Clone this repository, then change your working directory.

    ```shell
    git clone git@github.com:plonegovbr/plone.org.br.git
    cd plone.org.br/frontend
    ```

2.  Install this code base.

    ```shell
    make install
    ```


### Make convenience commands

Run `make help` to list the available Make commands.


### Set up development environment

Install package requirements.

```shell
make install
```

### Start developing

Start the backend.

```shell
make backend-docker-start
```

In a separate terminal session, start the frontend.

```shell
make start
```

### Lint code

Run ESlint, Prettier, and Stylelint in analyze mode.

```shell
make lint
```

### Format code

Run ESlint, Prettier, and Stylelint in fix mode.

```shell
make format
```

### i18n

Extract the i18n messages to locales.

```shell
make i18n
```

### Unit tests

Run unit tests.

```shell
make test
```

### Run acceptance tests

The acceptance tests use [Playwright](https://playwright.dev/) and live in `acceptance/tests`.
Install the browser once.

```shell
make install-acceptance
```

Run each of these steps in separate terminal sessions.

In the first session, start the frontend in development mode.

```shell
make acceptance-frontend-dev-start
```

In the second session, start the backend acceptance server.
It runs the `plonegovbr.site` acceptance layer, from the backend app.

```shell
make acceptance-backend-start
```

In the third session, start the Playwright interactive test runner.

```shell
make acceptance-test
```

To run them headless, as the CI does, use `make ci-acceptance-test`.

## License

The project is licensed under the MIT license.
