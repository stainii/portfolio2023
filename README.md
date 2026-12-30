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

![The dev server reads the content from the config bucket with the credentials of aws login, and serves photos and videos from static/resources.](docs/architecture/local.svg)

You need Node 26, the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), and an AWS user that can read the config bucket.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy the photos and videos into the project. Git ignores this folder.

   ```bash
   rsync -a ~/app/portfolio/resources static/
   ```

3. Sign in to AWS:

   ```bash
   aws login
   ```

4. Start the dev server and open <http://localhost:5173>:

   ```bash
   npm run dev
   ```

Good to know:

- The local site reads its texts from the real config bucket. A local change to a Markdown file is only visible after you upload it.
- The AWS session expires. Every page then gives a 500 error. Run `aws login` again.
- `npm run build` deletes `static/resources`. Repeat step 2 afterwards.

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

![New code goes through sam deploy and CloudFormation. New content goes through the upload script, which also clears the CloudFront cache.](docs/architecture/deployment.svg)

You also need the [SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html). Run `aws login` first.

### New content

The upload script reads `~/app/portfolio/markdown` and `~/app/portfolio/resources`. Set `PORTFOLIO_CONTENT` to use another folder than `~/app/portfolio`.

```bash
npm run upload:content
```

The script shows the changes and asks before it uploads. It also **deletes** files from S3 that no longer exist locally. Answer `y` to the last question to clear the CloudFront cache. Otherwise visitors can see the old version for up to a day.

### New code or infrastructure

1. Build the site into `lambda/`:

   ```bash
   npm run build:lambda
   ```

2. Deploy. SAM shows the change set and asks before it changes anything. Check that no bucket has `Replacement: True`.

   ```bash
   (cd infra && sam deploy)
   ```

3. Clear the CloudFront cache with `npm run upload:content`.

### First time, in a new AWS account

1. Create the certificate, in `us-east-1`:

   ```bash
   aws cloudformation deploy --region us-east-1 --stack-name PortfolioCertificateStack --template-file infra/certificate.yaml
   ```

   This command waits until you add the validation record to the DNS. You find that record in the ACM console. Keep it: ACM needs it to renew the certificate.

2. Put the ARN of the certificate in `infra/samconfig.toml`.
3. Build and deploy the code, as described above.
4. Put the name of the new config bucket in the `dev` and `preview` scripts in `package.json`.
5. Upload the content.
6. Point the DNS record `portfolio` to the CloudFront address. This is the output `PortfolioAddress` of the stack.

### Files in `infra`

| File | What it is for |
|---|---|
| `template.yaml` | All resources in `eu-west-1` |
| `certificate.yaml` | The certificate in `us-east-1` |
| `samconfig.toml` | The stack name, the region and the certificate for `sam deploy` |
| `build-lambda.sh` | Builds the site into `lambda/` |
| `upload-content.sh` | Uploads the content and clears the cache |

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
