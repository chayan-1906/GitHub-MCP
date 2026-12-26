const deviceLoginHtml: string = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>GitHub MCP - Log in with GitHub</title>
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐙</text></svg>">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
		* {
			box-sizing: border-box;
		}

		body {
			margin: 0;
			font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
			background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
			color: #333;
			display: flex;
			justify-content: center;
			align-items: center;
			min-height: 100vh;
			padding: 1rem;
		}

		.container {
			max-width: 500px;
			width: 100%;
		}

		.card {
			background: white;
			padding: 2.5rem;
			border-radius: 16px;
			box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15), 0 8px 16px rgba(0, 0, 0, 0.1);
			text-align: center;
			border: 1px solid rgba(255, 255, 255, 0.2);
		}

		.github-logo {
			display: block;
			width: 72px;
			height: 72px;
			margin: 0 auto 1.25rem;
		}

		.card h1 {
			color: #1a1a1a;
			margin: 0 0 0.5rem 0;
			font-size: 1.75rem;
			font-weight: 700;
			letter-spacing: -0.02em;
		}

		.card .subtitle {
			color: #6b7280;
			font-size: 1rem;
			line-height: 1.5;
			margin: 0 0 2rem 0;
			font-weight: 500;
		}

		.code {
			background: #f8fafc;
			border: 2px dashed #cbd5e1;
			border-radius: 12px;
			padding: 1.25rem;
			font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
			font-size: 2rem;
			font-weight: 700;
			letter-spacing: 0.15em;
			color: #1a1a1a;
			user-select: all;
		}

		.button {
			display: block;
			background: #1a1a1a;
			color: white;
			text-decoration: none;
			padding: 1rem;
			border-radius: 12px;
			font-size: 1rem;
			font-weight: 600;
			margin-top: 1.5rem;
		}

		.button:hover, .button:focus-visible {
			background: #374151;
		}

		.status {
			color: #6b7280;
			font-size: 0.95rem;
			line-height: 1.5;
			font-weight: 500;
			margin: 1.5rem 0 0 0;
		}

		.status.failed {
			color: #b91c1c;
		}

		@media (max-width: 480px) {
			.card {
				padding: 2rem 1.5rem;
			}

			.code {
				font-size: 1.5rem;
			}
		}
    </style>
</head>
<body>
<div class="container">
	<div class="card">
		<img class="github-logo" src="https://raw.githubusercontent.com/chayan-1906/GitHub-MCP/master/github.png" alt="GitHub"/>
		<h1>Log in with GitHub</h1>
		<p class="subtitle">Copy this code, then enter it on GitHub</p>

		<div class="code" id="code">{{userCode}}</div>

		<a class="button" id="button" href="{{verificationUri}}" target="_blank" rel="noopener">Copy code and open GitHub</a>

		<p class="status" id="status" role="status">Waiting for you to approve on GitHub. Keep this page open.</p>
	</div>
</div>
<script>
	const statusText = document.getElementById('status');
	const button = document.getElementById('button');
	let finished = false;

	button.addEventListener('click', () => {
		if (!finished) navigator.clipboard.writeText(document.getElementById('code').textContent).catch(() => {});
	});

	const showFailed = (message) => {
		finished = true;
		statusText.textContent = message;
		statusText.classList.add('failed');
		button.textContent = 'Get a new code';
		button.href = '/auth';
		button.removeAttribute('target');
	};

	const checkStatus = async () => {
		try {
			const response = await fetch('/auth/status/{{loginId}}');
			const {status, message} = await response.json();
			if (status === 'success') return window.location.replace('/auth/success');
			if (status === 'failed') return showFailed(message);
		} catch (error) {
			return showFailed('The GitHub MCP server has stopped. Start it again, then get a new code.');
		}
		setTimeout(checkStatus, 2000);
	};

	setTimeout(checkStatus, 2000);
</script>
</body>
</html>`;

export { deviceLoginHtml };
