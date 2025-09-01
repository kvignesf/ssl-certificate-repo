const tls = require('tls');
const url = require('url');

module.exports = async function (context, req) {
    const domain = (req.query.domain || (req.body && req.body.domain));
    if (!domain) {
        context.res = {
            status: 400,
            body: { error: 'Please pass a domain name in the query string or in the request body' }
        };
        return;
    }

    try {
        const sslDetails = await getSSLCertificateDetails(domain);
        context.res = {
            status: 200,
            body: sslDetails
        };
    } catch (error) {
        context.res = {
            status: 500,
            body: { error: error.message }
        };
    }
};

function getSSLCertificateDetails(domain) {
    return new Promise((resolve, reject) => {
        const options = {
            host: domain,
            port: 443,
            servername: domain,
            rejectUnauthorized: false,
            ciphers: 'ALL',
            secureContext: tls.createSecureContext(),
        };

        const socket = tls.connect(options, () => {
            const cert = socket.getPeerCertificate(true);
            if (!cert || Object.keys(cert).length === 0) {
                reject(new Error('No certificate found'));
                socket.end();
                return;
            }

            // Calculate days until expiration
            const validFrom = new Date(cert.valid_from);
            const validTo = new Date(cert.valid_to);
            const now = new Date();
            const daysLeft = Math.round((validTo - now) / (1000 * 60 * 60 * 24));

            const sslInfo = {
                domain: domain,
                issuer: cert.issuer?.O || cert.issuer?.CN || 'Unknown',
                validFrom: cert.valid_from,
                validTo: cert.valid_to,
                daysLeft: daysLeft >= 0 ? daysLeft : 0,
                subject: cert.subject?.O || cert.subject?.CN || 'Unknown',
            };

            socket.end();
            resolve(sslInfo);
        });

        socket.on('error', (err) => {
            reject(err);
        });
    });
}

