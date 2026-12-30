/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
	// needs an AWS session: the dev server reads the content from S3
	webServer: {
		command: 'npm run dev',
		port: 5173,
		reuseExistingServer: true
	},
	use: {
		baseURL: 'http://localhost:5173',
		channel: 'chrome'
	},
	testDir: 'tests'
};

export default config;
