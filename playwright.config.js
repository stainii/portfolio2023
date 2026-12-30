/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
	// starts the containers of compose.local.yaml too, so Docker must run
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
