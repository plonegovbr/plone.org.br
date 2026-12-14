# Backend

Projeto backend do site da comunidade brasileira de Plone.
É um projeto uv chamado `project` que instala o add-on `plonegovbr.site`, de [`packages/plonegovbr.site`](../packages/plonegovbr.site), por uma *path source*.

Ele guarda o lock file (`uv.lock`), as constraints da versão do Plone (`make update-constraints` as escreve em `pyproject.toml`), os grupos de dependências de teste e de contêiner, o `Dockerfile`, o script de criação do site e a configuração da instância local (`instance.yaml`).

## Comandos

Rode estes comandos nesta pasta.
O ambiente virtual é o `.venv` da raiz do repositório.

```shell
make install                # Instala as dependências e cria a configuração da instância
make create-site            # Cria o site Plone, com o conteúdo de exemplo
make start                  # Inicia o Plone em http://localhost:8080
make test                   # Roda os testes do add-on e os do projeto
make lint                   # Verifica o projeto e o add-on
make format                 # Formata o projeto e o add-on
make add <template_name>    # Acrescenta um subtemplate do bobtemplates.plone ao add-on
```

A imagem é construída a partir da raiz do repositório, para copiar o add-on ao lado do projeto:

```shell
make build-image
```
