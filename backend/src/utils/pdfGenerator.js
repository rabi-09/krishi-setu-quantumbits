const PDFDocument = require('pdfkit');

const generateCertificatePDF = (farmer, cropProgress, certificate) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            layout: 'landscape',
            margins: { top: 50, bottom: 50, left: 60, right: 60 },
        });

        const buffers = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // Background
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f0fdf4');

        // Border
        doc
            .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
            .lineWidth(4)
            .stroke('#15803d');

        doc
            .rect(28, 28, doc.page.width - 56, doc.page.height - 56)
            .lineWidth(1.5)
            .stroke('#86efac');

        // Header
        doc
            .fillColor('#15803d')
            .fontSize(36)
            .font('Helvetica-Bold')
            .text('🌾 KrishiSetu', { align: 'center' })
            .moveDown(0.2);

        doc
            .fillColor('#166534')
            .fontSize(14)
            .font('Helvetica')
            .text('Empowering Farmers Through Knowledge', { align: 'center' })
            .moveDown(0.5);

        // Divider
        doc
            .moveTo(80, doc.y)
            .lineTo(doc.page.width - 80, doc.y)
            .lineWidth(1)
            .stroke('#86efac')
            .moveDown(0.5);

        // Certificate title
        doc
            .fillColor('#1a1a1a')
            .fontSize(26)
            .font('Helvetica-Bold')
            .text('CERTIFICATE OF COMPLETION', { align: 'center' })
            .moveDown(0.4);

        doc
            .fillColor('#555')
            .fontSize(13)
            .font('Helvetica')
            .text('This is to certify that', { align: 'center' })
            .moveDown(0.3);

        // Farmer name
        doc
            .fillColor('#15803d')
            .fontSize(30)
            .font('Helvetica-Bold')
            .text(farmer.name.toUpperCase(), { align: 'center' })
            .moveDown(0.3);

        doc
            .fillColor('#555')
            .fontSize(13)
            .font('Helvetica')
            .text(
                `has successfully completed the ${cropProgress.modules.length}-module structured farming curriculum for`,
                { align: 'center' }
            )
            .moveDown(0.2);

        // Crop name
        doc
            .fillColor('#166534')
            .fontSize(22)
            .font('Helvetica-Bold')
            .text(`🌱 ${cropProgress.cropName.toUpperCase()} FARMING`, { align: 'center' })
            .moveDown(0.3);

        doc
            .fillColor('#555')
            .fontSize(12)
            .font('Helvetica')
            .text(
                'conducted by KrishiSetu AgriTech Platform, demonstrating commitment to sustainable and modern farming practices.',
                { align: 'center', width: 580 }
            )
            .moveDown(0.6);

        // Divider
        doc
            .moveTo(80, doc.y)
            .lineTo(doc.page.width - 80, doc.y)
            .lineWidth(1)
            .stroke('#86efac')
            .moveDown(0.5);

        // Footer info
        const colWidth = (doc.page.width - 120) / 3;
        const startY = doc.y;

        doc
            .fillColor('#333')
            .fontSize(10)
            .font('Helvetica-Bold')
            .text('Certificate ID', 60, startY, { width: colWidth, align: 'center' })
            .text('Date of Completion', 60 + colWidth, startY, { width: colWidth, align: 'center' })
            .text('Issued By', 60 + 2 * colWidth, startY, { width: colWidth, align: 'center' });

        doc
            .fillColor('#15803d')
            .fontSize(10)
            .font('Helvetica')
            .text(certificate.certificateId, 60, startY + 18, { width: colWidth, align: 'center' })
            .text(
                new Date(certificate.issuedAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                }),
                60 + colWidth,
                startY + 18,
                { width: colWidth, align: 'center' }
            )
            .text('KrishiSetu Platform', 60 + 2 * colWidth, startY + 18, {
                width: colWidth,
                align: 'center',
            });

        doc.end();
    });
};

module.exports = { generateCertificatePDF };
