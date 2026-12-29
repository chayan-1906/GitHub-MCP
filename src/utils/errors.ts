// GitHub explains what went wrong in the body of the response. without a body, the normal error message is used
const getGitHubErrorMessage = (error: any): string => {
    const {message, errors} = error.response?.data || {};
    // some errors have no message, only a field and a code, for example name and already_exists
    const details: string = (Array.isArray(errors) ? errors : []).map((item: { message?: string; field?: string; code?: string; }) => item.message || [item.field, item.code?.replace(/_/g, ' ')].filter(Boolean).join(' ')).filter(Boolean).join('. ');
    return [message || error.message, details].filter(Boolean).join(': ');
}

export { getGitHubErrorMessage };
