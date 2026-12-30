# Stijn Hooft's portfolio (2023+)

The source code of [portfolio.stijnhooft.be](https://portfolio.stijnhooft.be).

The site is built with SvelteKit. It has no database: all texts are Markdown files in S3. It runs on AWS, with Lambda and CloudFront.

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
4. The Svelte components turn the Markdown into HTML, with Marked and Prism.
5. The browser loads photos and videos from `/resources/`.

An unknown slug gives a 404.

| Folder | Contents |
|---|---|
| `src/routes` | The pages: home, `/blog`, `/labs` and `/projects` |
| `src/components` | The Svelte components of the home page and the detail pages |
| `src/utils` | `ContentService`, the Markdown parser and the carousel |
| `infra` | The AWS templates and the deploy scripts |
| `docs/architecture` | The diagrams in this README, and their source |

## Run the site locally

![The dev server reads texts from a local S3 container and photos from an nginx container. Both containers read your content folder.](docs/architecture/local.svg)

The local site works without AWS. Two Docker containers replace the buckets. They read your content folder directly, and never write to it.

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

2. Start the containers and the dev server, and open <http://localhost:5173>:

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
| `npm run local:down` | Stops the containers |

The settings are in `local.env` and `compose.local.yaml`. Set `PORTFOLIO_CONTENT` to use another folder than `~/app/portfolio`.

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
| `clear-cache.sh` | Clears the CloudFront cache. The two scripts above use it |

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

### Code
Instead of using Marked's code rendering, I've replaced this with a renderer of Prism.

Always define the language after the backticks. Java, JSON, YAML, HTTP and the languages in Prism's core are loaded. For any other language, the parser assumes an HTML-like language.

## Update the diagrams

The diagrams are made with the [archify](https://github.com/tt-a1i/archify) skill. Edit the `.architecture.json` file in `docs/architecture`, and ask Claude Code to export the SVG again.
