# Stijn Hooft's portfolio (2023+)

The source code of [portfolio.stijnhooft.be](https://portfolio.stijnhooft.be).

The site is built with SvelteKit. It has no database: all texts are Markdown files in S3. It runs on AWS, with Lambda and CloudFront. On your own computer it runs without AWS: two Docker containers replace the S3 buckets.

- [How the site works](#how-the-site-works)
- [Run the site locally](#run-the-site-locally)
- [How the site runs on AWS](#how-the-site-runs-on-aws)
- [Deploy to AWS](#deploy-to-aws)
- [Markdown extensions](#markdown-extensions)

## How the site works

![A visitor opens a page. The page route asks ContentService for the slug, which reads the config bucket. Svelte components turn the Markdown into HTML. An unknown slug gives a 404.](docs/architecture/site.svg)

1. A visitor opens a page, for example `/projects/vdab`.
2. The page route asks `ContentService` for the page with slug `vdab`.
3. `ContentService` reads `index.yaml` from the config bucket. This file lists every page. For a detail page, it also reads the Markdown file of that page.
4. The Svelte components turn the Markdown into HTML, with Marked.
5. The browser loads photos and videos from `/resources/`.

An unknown slug gives a 404.

| Folder | Contents |
|---|---|
| `src/routes` | The pages: home, `/labs` and `/projects` |
| `src/components` | The Svelte components of the home page and the detail pages |
| `src/utils` | `ContentService`, the Markdown parser and the carousel |
| `infra` | The AWS templates, and the scripts for code and content |
| `docs/architecture` | The diagrams in this README, and their source |

## Run the site locally

![The dev server reads texts from a local S3 container and photos from an nginx container. Both containers read your content folder.](docs/architecture/local.svg)

The local site works without AWS. The site itself runs in the Vite dev server, not in Docker. Two containers from `compose.local.yaml` replace the AWS parts:

| Container | Replaces | Software | Address |
|---|---|---|---|
| `config-bucket` | The config bucket | [VersityGW](https://github.com/versity/versitygw), a small S3 server | `127.0.0.1:9000` |
| `resources` | CloudFront and the data bucket, for `/resources/` | nginx | `127.0.0.1:9001` |

Both containers read your content folder directly, and never write to it. They only accept connections from your own computer.

You need Node 26 (`nvm use`), Docker, and a content folder:

```text
~/app/portfolio/
├── markdown/     index.yaml and the Markdown files
└── resources/    photos, videos and downloads
```

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Start Docker. Then start the containers and the dev server with one command, and open <http://localhost:5173>:

   ```bash
   npm run dev
   ```

Edit a Markdown file and reload the page to see the result. Nothing goes to AWS until you run `npm run upload:content`.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site with the local containers |
| `npm run dev:aws` | Runs the site with the texts in the real config bucket and the photos of the live site. Run `aws login` first |
| `npm test` | Tests the home page, a detail page and the 404 page, in Chrome |
| `npm run build` and `npm run preview` | Builds the site and runs the production version, with the local containers |
| `npm run local:up` | Starts only the containers. `npm run dev` and `npm run preview` do this for you |
| `npm run local:down` | Stops the containers. They keep running after you stop the dev server |

The settings are in `local.env` and `compose.local.yaml`. The credentials in `local.env` only work for the local container. Set `PORTFOLIO_CONTENT` to use another folder than `~/app/portfolio`.

### Start on a new computer

The code is in git, the content is not. You get the content from S3.

1. Install Git, Node 26, Docker and the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).
2. Clone this repository, and run `npm install` in it.
3. Sign in to AWS, with a user that can read the stack and both buckets:

   ```bash
   aws login
   ```

4. Download the content to `~/app/portfolio`:

   ```bash
   npm run download:content
   ```

5. Start the site with `npm run dev`. From here on, you no longer need AWS.

The download script shows the files and asks before it downloads. It overwrites local files that differ from S3, and never deletes local files.

Wait until the download is complete before you run `npm run upload:content`. An upload deletes files from S3 that you do not have locally.

## How the site runs on AWS

![CloudFront serves all visitors. It gets pages from Lambda and files under /resources/ from the data bucket. Lambda reads its content from the config bucket.](docs/architecture/aws.svg)

| Part | What it does |
|---|---|
| **CloudFront** | Receives all visitors and keeps every page for one day |
| **Lambda** | Runs the SvelteKit server. The [Lambda Web Adapter](https://github.com/awslabs/aws-lambda-web-adapter) turns Lambda events into HTTP requests |
| **Config bucket** | `index.yaml` and the Markdown files. Only the Lambda reads it |
| **Data bucket** | Photos, videos and downloads. CloudFront serves everything under `/resources/`, so all of it is public |
| **ACM certificate** | HTTPS for `portfolio.stijnhooft.be`. It must be in `us-east-1`, all the rest is in `eu-west-1` |
| **Cloudflare** | DNS only. The record `portfolio` points to CloudFront, with the proxy off |

CloudFront signs its requests to the Lambda and the data bucket. Both refuse all other visitors with a 403.

## Deploy to AWS

Code and content have separate routes. You can change a text without a deploy, and deploy code without touching the content.

![New code goes through deploy:code and CloudFormation. New content goes through upload:content, straight to the content buckets. Both clear the CloudFront cache.](docs/architecture/deployment.svg)

| | Code | Content (config and data) |
|---|---|---|
| **What** | `src` and `infra` | `index.yaml`, Markdown, photos and videos |
| **Command** | `npm run deploy:code` | `npm run upload:content` |
| **Goes to** | The Lambda and the other AWS resources | The config bucket and the data bucket |
| **Through CloudFormation** | Yes | No, straight to S3 |
| **In git** | Yes | No |

You also need the [SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html). Run `aws login` first.

Both commands end with the question to clear the CloudFront cache. Answer `y`. Otherwise visitors can see the old version for up to a day. To only clear the cache, run `bash infra/clear-cache.sh`.

### Update the code

```bash
npm run deploy:code
```

This builds the site into `lambda/` and runs `sam deploy`. SAM shows the change set and asks before it changes anything. Check that no bucket has `Replacement: True`.

### Update the content

```bash
npm run upload:content
```

This reads `~/app/portfolio/markdown` and `~/app/portfolio/resources`. Set `PORTFOLIO_CONTENT` to use another folder than `~/app/portfolio`.

The script shows the changes and asks before it uploads. It also **deletes** files from S3 that no longer exist locally.

### Undo a wrong upload

Both buckets keep replaced and deleted files for 30 days (S3 Versioning). List the versions of a file, with its path in the bucket as prefix:

```bash
aws s3api list-object-versions --bucket <bucket> --prefix <path>
```

Download the version that you need to its place in `~/app/portfolio`:

```bash
aws s3api get-object --bucket <bucket> --key <path> --version-id <version-id> <local file>
```

Then run `npm run upload:content`. If you only restore the file in S3, the next upload deletes or replaces it again.

### First time, in a new AWS account

1. Create the certificate, in `us-east-1`:

   ```bash
   aws cloudformation deploy --region us-east-1 --stack-name PortfolioCertificateStack --template-file infra/certificate.yaml
   ```

   This command waits until you add the validation record to the DNS. You find that record in the ACM console. Keep it: ACM needs it to renew the certificate.

2. Put the ARN of the certificate in `infra/samconfig.toml`.
3. Deploy the code with `npm run deploy:code`.
4. Put the name of the new config bucket in the `dev:aws` script in `package.json`.
5. Upload the content with `npm run upload:content`.
6. Point the DNS record `portfolio` to the CloudFront address. This is the output `PortfolioAddress` of the stack.

### Files in `infra`

| File | What it is for |
|---|---|
| `template.yaml` | All resources in `eu-west-1` |
| `certificate.yaml` | The certificate in `us-east-1` |
| `samconfig.toml` | The stack name, the region and the certificate for `sam deploy` |
| `build-lambda.sh` | Builds the site into `lambda/` |
| `deploy-code.sh` | Builds and deploys the code, and clears the cache |
| `upload-content.sh` | Uploads the content, and clears the cache |
| `download-content.sh` | Downloads the content from S3 |
| `clear-cache.sh` | Clears the CloudFront cache. `deploy-code.sh` and `upload-content.sh` use it |

## Markdown extensions
Markdown offers a nice set of basic options. Still, I needed to express more types of elements. These are the extensions that I've built in the parser:

### Video
You can use an image tag to also define a video:

```markdown
![Responsive Angular app, 2016](/resources/labs/my-old-portfolios/2016.mov)
```

The parser will look at the file extension, and render the correct html element.

### Image carousel
This has been implemented as a custom web component. Since you can use HTML in Markdown, you can define:

```html
<app-carousel>

![Early 2012](/resources/labs/nostalgia/2012_1.jpg)
![Early 2012](/resources/labs/nostalgia/2012_3.jpg)
![Early 2012](/resources/labs/nostalgia/2012_4.jpg)

</app-carousel>
```

## Files of the old server

`Dockerfile` and `docker-compose.yml` ran the site on the previous server. The local site and AWS do not use them.

## Update the diagrams

The diagrams are made with the [archify](https://github.com/tt-a1i/archify) skill. Edit the `.architecture.json` file in `docs/architecture`, and ask Claude Code to export the SVG again.
