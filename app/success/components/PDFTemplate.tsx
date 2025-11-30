import React, { useEffect, useRef } from 'react';

interface PDFTemplateProps {
    brideName: string;
    groomName: string;
    marriageDate: string;
    location?: string;
    redirectUrl: string;
}

export const PDFTemplate: React.FC<PDFTemplateProps> = ({
    brideName,
    groomName,
    marriageDate,
    location,
    redirectUrl
}) => {
    const qrCanvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const generateQRCode = async () => {
            if (!qrCanvasRef.current) return;
            if (!redirectUrl) {
                console.warn('No redirect URL provided for QR code');
                return;
            }

            try {
                // Import qrcode dynamically to avoid SSR issues
                const qrcode = (await import('qrcode')).default;

                // Generate QR code with the actual redirect URL
                await qrcode.toCanvas(qrCanvasRef.current, redirectUrl, {
                    width: 130,
                    margin: 1,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    },
                    errorCorrectionLevel: 'M'
                });
            } catch (error) {
                console.error('Error generating QR code:', error);
                // Fallback: create a simple pattern
                const canvas = qrCanvasRef.current;
                const ctx = canvas?.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = 'white';
                    ctx.fillRect(0, 0, 130, 130);
                    ctx.fillStyle = 'black';
                    ctx.font = '12px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('QR Code Error', 65, 65);
                }
            }
        };

        generateQRCode();
    }, [redirectUrl]);

    return (
        <div
            style={{
                width: '500px',
                height: '800px',
                background: 'linear-gradient(135deg, #fef3c7 0%, #fed7aa 50%, #fef3c7 100%)',
                padding: '15px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontFamily: 'Arial, sans-serif'
            }}
        >
            {/* Wedding Logo */}
            <div style={{
                width: '100%',
                marginBottom: '16px',
                marginTop: '12px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <div style={{
                    width: '100px',
                    height: '100px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    padding: '8px',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                    border: '2px solid #f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                }}>
                    <div style={{
                        width: '100px',
                        height: '90px',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <img
                            src="/weddingLogo.png"
                            alt="Wedding Logo"
                            style={{
                                width: '100px',
                                height: '80px',
                                objectFit: 'cover',
                                // objectPosition: 'center',
                                // display: 'block',
                                margin: '0'
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Bride & Groom Names */}
            <div style={{
                width: '100%',
                textAlign: 'center',
                marginBottom: '16px'
            }}>
                <h1 style={{
                    fontSize: '28px',
                    fontWeight: 'bold',
                    color: '#1f2937',
                    marginBottom: '6px',
                    fontFamily: 'Georgia, serif'
                }}>
                    {brideName} & {groomName}
                </h1>
            </div>

            {/* Marriage Date */}
            <div style={{
                width: '100%',
                textAlign: 'center',
                marginBottom: '20px'
            }}>
                <p style={{
                    fontSize: '18px',
                    color: '#374151',
                    fontWeight: '500',
                    marginBottom: '3px'
                }}>
                    {marriageDate}
                </p>
                {location && (
                    <p style={{
                        fontSize: '14px',
                        color: '#6b7280'
                    }}>
                        {location}
                    </p>
                )}
            </div>

            {/* Divider */}
            <div style={{
                width: '80px',
                height: '2px',
                background: 'linear-gradient(to right, #f59e0b, #f97316)',
                margin: '0 auto 20px auto',
                borderRadius: '4px'
            }}></div>

            {/* QR Code */}
            <div style={{
                width: '100%',
                textAlign: 'center',
                marginBottom: '20px'
            }}>
                <h2 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#1f2937',
                    marginBottom: '10px'
                }}>
                    QR Code für Foto-Upload und Video-Upload
                </h2>
                <div style={{
                    display: 'inline-block',
                    padding: '16px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                    border: '2px solid #f59e0b'
                }}>
                    {/* Real QR Code Canvas */}
                    <div style={{
                        width: '140px',
                        height: '140px',
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                    }}>
                        {!redirectUrl ? (
                            <div style={{
                                fontSize: '12px',
                                color: '#666',
                                textAlign: 'center',
                                padding: '10px'
                            }}>
                                Loading QR Code...
                            </div>
                        ) : (
                            <canvas
                                ref={qrCanvasRef}
                                width="130"
                                height="130"
                                style={{
                                    border: '1px solid #f3f4f6',
                                    borderRadius: '4px'
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Instructions */}
            <div style={{
                width: '100%',
                textAlign: 'center',
                marginBottom: '16px'
            }}>
                <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    padding: '14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(245, 158, 11, 0.6)',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    width: '100%',
                    maxWidth: '360px',
                    margin: '0 auto'
                }}>
                    <h3 style={{
                        fontSize: '15px',
                        fontWeight: '600',
                        color: '#1f2937',
                        marginBottom: '10px'
                    }}>
                        📸 Anleitung für Gäste
                    </h3>
                    <div style={{ textAlign: 'left' }}>
                        <p style={{ fontSize: '11px', color: '#374151', marginBottom: '5px' }}>
                            • Scanne den QR-Code mit deinem Smartphone
                        </p>
                        <p style={{ fontSize: '11px', color: '#374151', marginBottom: '5px' }}>
                            • Lade deine schönsten Hochzeitsfotos hoch
                        </p>
                        <p style={{ fontSize: '11px', color: '#374151', marginBottom: '5px' }}>
                            • Werde Teil der gemeinsamen Erinnerung
                        </p>
                        <p style={{ fontSize: '11px', color: '#374151', marginBottom: '5px' }}>
                            • Alle Fotos werden automatisch gesammelt
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{
                width: '100%',
                textAlign: 'center',
                marginTop: 'auto'
            }}>
                <p style={{
                    fontSize: '11px',
                    color: '#6b7280'
                }}>
                    Generated by Your Wedding Album
                </p>
            </div>
        </div>
    );
};
