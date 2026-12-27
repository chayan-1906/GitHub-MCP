// GitHub explains what went wrong in the body of the response. without a body, the normal error message is used
const getGitHubErrorMessage = (error: any): string => {
    const {message, errors} = error.response?.data || {};
    const details: string = (Array.isArray(errors) ? errors : []).map((item: { message?: string }) => item.message).filter(Boolean).join('. ');
    return [message || error.message, details].filter(Boolean).join(': ');
}

export { getGitHubErrorMessage };
