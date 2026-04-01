'use client';

import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: 'Helvetica' },
  header: { fontSize: 22, marginBottom: 20, textAlign: 'center', color: '#1e40af' },
  subheader: { fontSize: 14, marginBottom: 10, color: '#374151' },
  table: { display: 'table', width: 'auto', marginBottom: 20 },
  tableRow: { flexDirection: 'row', borderBottom: '1px solid #ddd' },
  tableCell: { padding: 8, flex: 1 },
  total: { marginTop: 20, textAlign: 'right', fontSize: 14, fontWeight: 'bold' },
  footer: { marginTop: 40, textAlign: 'center', fontSize: 10, color: '#666' }
});

export default function PDFReport({ data, period }: { data: any; period: string }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.header}>Card Trade System - Reporte</Text>
        <Text style={styles.subheader}>Período: {period}</Text>

        <View style={styles.table}>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Tipo</Text>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Descripción</Text>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Monto</Text>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Fecha</Text>
          </View>

          {data.recentTransactions.map((t: any, i: number) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>{t.type}</Text>
              <Text style={styles.tableCell}>{t.description}</Text>
              <Text style={styles.tableCell}>${t.amount}</Text>
              <Text style={styles.tableCell}>{new Date(t.createdAt).toLocaleDateString()}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.total}>
          Ventas Totales: ${data.summary.totalSales} | Puntos Canjeados: {data.summary.pointsRedeemed}
        </Text>

        <Text style={styles.footer}>
          Generado por Card Trade System • {new Date().toLocaleDateString()}
        </Text>
      </Page>
    </Document>
  );
}