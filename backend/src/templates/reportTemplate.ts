export function buildHtmlreport(title: string, sections: any[]) {
    const now = new Date().toISOString();
    const sectionsHtml = sections.map((s: any) => `
        <section style="margin-bottom:18px">
            <h2 style="font-size:18px;margin:0 0 8px 0">${s.title}</h2>
            <table style="width:100%;border-collapse:collapse">
                ${s.fields
                    .map(
                        (f: any) =>
                    `<tr>
                        <td style="padding:6px 8px;border:1px solid #eee;width:40%">${f.label}</td>
                        <td style="padding:6px 8px;border:1px solid #eee">${f.value ?? 'N/A'}</td>
                    </tr>`
                    )
                    .join('')}
            </table>
        </section>`
    ).join('');

    return `
    <!doctype html>
    <html>
        <head>
            <meta charset="utf-8" />
            <title>${title}</title>
        </head>
        <body style="font-family: Arial, Helvetica, sans-serif; padding:24px">
            <h1 style="margin-bottom:4px">${title}</h1>
            <div style="color:#666;font-size:12px;margin-bottom:12px">Generated on ${now}</div>
            ${sectionsHtml}
        </body>
    </html>
    `;
}