import React, { useState, useEffect } from 'react';
import { Fornecedor, Fatura, NotaCredito } from '../../types';

const API_BASE = 'http://localhost:3001/api';

// Logo GESTAHORA para o relatório
const LOGO_GESTAHORA = '/assets/logo.png';

export default function RelatoriosTab() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [tipoRelatorio, setTipoRelatorio] = useState<'fornecedor' | 'geral'>('fornecedor');
  const [fornecedorId, setFornecedorId] = useState('');
  const [mes, setMes] = useState(new Date().getMonth());
  const [ano, setAno] = useState(new Date().getFullYear());
  const [estado, setEstado] = useState<'todas' | 'pagas' | 'pendentes'>('todas');
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mostrarRelatorioVisual, setMostrarRelatorioVisual] = useState(false);

  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  useEffect(() => {
    loadFornecedores();
  }, []);

  const loadFornecedores = async () => {
    try {
      const response = await fetch(`${API_BASE}/fornecedores`);
      setFornecedores(await response.json());
    } catch (err) {
      console.error('Erro ao carregar fornecedores:', err);
    }
  };

  const gerarRelatorio = async () => {
    setLoading(true);
    setResultado(null);
    setMostrarRelatorioVisual(false);

    try {
      // Validar dados antes de enviar
      if (tipoRelatorio === 'fornecedor' && !fornecedorId) {
        alert('❌ Selecione um fornecedor');
        setLoading(false);
        return;
      }

      const endpoint = tipoRelatorio === 'fornecedor'
        ? `${API_BASE}/relatorios/avenca-fornecedor?fornecedorId=${fornecedorId}&mes=${mes}&ano=${ano}&estado=${estado}`
        : `${API_BASE}/relatorios/avenca-geral?mes=${mes}&ano=${ano}&estado=${estado}`;

      const response = await fetch(endpoint);
      const data = await response.json();

      // Verificar se a resposta contém erro
      if (!response.ok) {
        throw new Error(data.erro || `Erro ${response.status}: ${response.statusText}`);
      }

      // Verificar se os dados estão completos
      if (!data.faturas || !data.resumo) {
        throw new Error('Dados incompletos recebidos do servidor');
      }

      setResultado(data);
      setMostrarRelatorioVisual(true);
    } catch (err: any) {
      console.error('Erro ao gerar relatório:', err);
      alert('❌ Erro ao gerar relatório: ' + (err.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const imprimirRelatorio = () => {
    window.print();
  };

  const gerarPDF = () => {
    if (!resultado) {
      alert('❌ Nenhum resultado para gerar PDF');
      return;
    }

    const fornecedor = tipoRelatorio === 'fornecedor' && fornecedorId
      ? fornecedores.find(f => f.id === fornecedorId)
      : null;

    const fornecedorNome = fornecedor?.nome || 'Todos os Fornecedores';

    // Logo GESTAHORA em base64 (simplificado - usará um placeholder que pode ser substituído)
    const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAADICAYAAACtWK6eAAAACXBIWXMAAAsTAAALEwEAmpwYAAAF0WlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOnhtcE1NPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvbW0vIiB4bWxuczpzdEV2dD0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL3NUeXBlL1Jlc291cmNlRXZlbnQjIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOnBob3Rvc2hvcD0iaHR0cDovL25zLmFkb2JlLmNvbS9waG90b3Nob3AvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDI1LTAzLTEyVDE4OjQ0OjIyKzAwOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDI1LTAzLTEyVDE4OjQ0OjIyKzAwOjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyNS0wMy0xMlQxODo0NDoyMiswMDowMCIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDozMGEyYzgzNy1iNDM0LTQ0YzAtYjM5Mi0zYjQ5YjQ5YjQ5YjQiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDozMGEyYzgzNy1iNDM0LTQ0YzAtYjM5Mi0zYjQ5YjQ5YjQ5YjQiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDozMGEyYzgzNy1iNDM0LTQ0YzAtYjM5Mi0zYjQ5YjQ5YjQ5YjQiIGRjOmZvcm1hdD0iaW1hZ2UvcG5nIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIj4gPHhtcE1NOkhpc3Rvcnk+IDxyZGY6U2VxPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY3JlYXRlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDozMGEyYzgzNy1iNDM0LTQ0YzAtYjM5Mi0zYjQ5YjQ5YjQ5YjQiIHN0RXZ0OndoZW49IjIwMjUtMDMtMTJUMTg6NDQ6MjIrMDA6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIvPiA8L3JkZjpTZXE+IDwveG1wTU06SGlzdG9yeT4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4B//79/Pv6+fj39vX08/Lx8O/u7ezr6uno5+bl5OPi4eDf3t3c29rZ2NfW1dTT0tHQz87NzMvKycjHxsXEw8LBwL++vby7urm4t7a1tLOysbCvrq2sq6qpqKempaSjoqGgn56dnJuamZiXlpWUk5KRkI+OjYyLiomIh4aFhIOCgYB/fn18e3p5eHd2dXRzcnFwb25tbGtqaWhnZmVkY2JhYF9eXVxbWllYV1ZVVFNSUVBPTk1MS0pJSEdGRURDQkFAPz49PDs6OTg3NjU0MzIxMC8uLSwrKikoJyYlJCMiISAfHh0cGxoZGBcWFRQTEhEQDw4NDAsKCQgHBgUEAwIBAAAh+QQBAAABACwAAAAAFQAJAAACF4yPgMsJ2mJ4VDKKrd4GVz5lYPeMiVUAADs=';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Relatório - ${fornecedorNome} - ${meses[mes]} ${ano}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          h1 { color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
          h2 { color: #666; font-size: 16px; }
          .header { text-align: center; margin-bottom: 30px; }
          .logo-container { text-align: center; margin-bottom: 20px; }
          .logo-container img { max-width: 200px; height: auto; }
          .fornecedor-info { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .fornecedor-info h3 { margin-top: 0; color: #667eea; }
          .fornecedor-dados { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .fornecedor-dado { font-size: 13px; }
          .fornecedor-dado strong { color: #333; }
          .resumo { display: flex; gap: 20px; margin: 20px 0; flex-wrap: wrap; }
          .resumo-item { background: #f5f5f5; padding: 15px; border-radius: 8px; text-align: center; min-width: 120px; }
          .resumo-label { font-size: 12px; color: #666; display: block; }
          .resumo-valor { font-size: 18px; font-weight: bold; color: #333; display: block; margin-top: 5px; }
          .notas-credito { background: #fff3cd; padding: 15px; border-radius: 8px; margin: 15px 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #667eea; color: white; padding: 10px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #ddd; }
          .valor { font-weight: bold; color: #27ae60; }
          .pago { color: #27ae60; }
          .pendente { color: #e74c3c; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #ddd; padding-top: 20px; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-container">
            <img src="${logoBase64}" alt="GESTAHORA FATURAS" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <h1 style="display:none;">GESTAHORA FATURAS</h1>
          </div>
          <h2>${tipoRelatorio === 'fornecedor' ? 'Relatório por Fornecedor' : 'Relatório Geral'}</h2>
          <p><strong>${fornecedorNome}</strong></p>
          <p>${meses[mes]} de ${ano}</p>
        </div>

        ${fornecedor ? `
        <div class="fornecedor-info">
          <h3>📋 Dados do Fornecedor</h3>
          <div class="fornecedor-dados">
            <div class="fornecedor-dado"><strong>Nome:</strong> ${fornecedor.nome || '-'}</div>
            <div class="fornecedor-dado"><strong>NIF:</strong> ${fornecedor.nif || '-'}</div>
            <div class="fornecedor-dado"><strong>Telefone:</strong> ${fornecedor.telefone || '-'}</div>
            <div class="fornecedor-dado"><strong>Email:</strong> ${fornecedor.email || '-'}</div>
            <div class="fornecedor-dado"><strong>NIB/IBAN:</strong> ${fornecedor.nib_iban || '-'}</div>
            <div class="fornecedor-dado"><strong>Morada:</strong> ${fornecedor.morada || '-'}</div>
          </div>
        </div>
        ` : ''}

        <div class="resumo">
          <div class="resumo-item">
            <span class="resumo-label">Total Faturas</span>
            <span class="resumo-valor">${resultado.resumo.totalFaturas}</span>
          </div>
          <div class="resumo-item">
            <span class="resumo-label">Total</span>
            <span class="resumo-valor">${formatarValor(resultado.resumo.total)}</span>
          </div>
          <div class="resumo-item">
            <span class="resumo-label">Total Pago</span>
            <span class="resumo-valor" style="color: #27ae60;">${formatarValor(resultado.resumo.totalPago)}</span>
          </div>
          ${resultado.resumo.totalNotasCredito !== undefined ? `
          <div class="resumo-item">
            <span class="resumo-label">Notas de Crédito</span>
            <span class="resumo-valor" style="color: #f39c12;">${formatarValor(resultado.resumo.totalNotasCredito)}</span>
          </div>
          ` : ''}
          <div class="resumo-item">
            <span class="resumo-label">Pendente</span>
            <span class="resumo-valor" style="color: #e74c3c;">${formatarValor(resultado.resumo.totalPendente)}</span>
          </div>
          ${resultado.resumo.totalPendenteComAbate !== undefined ? `
          <div class="resumo-item" style="background: #d4edda;">
            <span class="resumo-label">Pendente c/ Abate</span>
            <span class="resumo-valor" style="color: #155724;">${formatarValor(resultado.resumo.totalPendenteComAbate)}</span>
          </div>
          ` : ''}
        </div>

        ${resultado.notasCredito && resultado.notasCredito.length > 0 ? `
        <div class="notas-credito">
          <h3>📝 Notas de Crédito Disponíveis</h3>
          <ul>
            ${resultado.notasCredito.map((nc: NotaCredito) => `
              <li>${nc.numero_nota} - ${formatarValor(nc.valor)}</li>
            `).join('')}
          </ul>
        </div>
        ` : ''}

        <table>
          <thead>
            <tr>
              <th>Número</th>
              <th>Fornecedor</th>
              <th>Valor</th>
              <th>Emissão</th>
              <th>Vencimento</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${resultado.faturas.map((f: Fatura) => `
              <tr>
                <td>${f.numero_fatura}</td>
                <td>${f.fornecedor_nome}</td>
                <td class="valor">${formatarValor(f.valor)}</td>
                <td>${formatarData(f.data_emissao)}</td>
                <td>${f.data_vencimento ? formatarData(f.data_vencimento) : '-'}</td>
                <td class="${f.pago ? 'pago' : 'pendente'}">${f.pago ? '✅ Pago' : '❌ Pendente'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>GESTAHORA FATURAS - Relatório gerado em ${new Date().toLocaleString('pt-PT')}</p>
          <p>Documento gerado automaticamente pelo sistema</p>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="padding: 10px 20px; font-size: 16px; cursor: pointer;">🖨️ Imprimir / Guardar PDF</button>
        </div>
      </body>
      </html>
    `;

    const janela = window.open('', '_blank');
    if (janela) {
      janela.document.write(html);
      janela.document.close();
    }
  };

  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(valor);
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-PT');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 Relatórios</h2>

      {/* Filtros */}
      <div style={styles.card}>
        <div style={styles.filtrosGrid}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Tipo de Relatório</label>
            <select
              style={styles.select}
              value={tipoRelatorio}
              onChange={(e) => setTipoRelatorio(e.target.value as any)}
            >
              <option value="fornecedor">📄 Relatório por Fornecedor</option>
              <option value="geral">📊 Relatório Geral</option>
            </select>
          </div>

          {tipoRelatorio === 'fornecedor' && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Fornecedor</label>
              <select
                style={styles.select}
                value={fornecedorId}
                onChange={(e) => setFornecedorId(e.target.value)}
              >
                <option value="">Selecione</option>
                {fornecedores.map(f => (
                  <option key={f.id} value={f.id}>{f.nome}</option>
                ))}
              </select>
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Mês</label>
            <select
              style={styles.select}
              value={mes}
              onChange={(e) => setMes(parseInt(e.target.value))}
            >
              {meses.map((m, i) => (
                <option key={i} value={i}>{m}</option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Ano</label>
            <select
              style={styles.select}
              value={ano}
              onChange={(e) => setAno(parseInt(e.target.value))}
            >
              {[ano - 2, ano - 1, ano, ano + 1, ano + 2].map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Estado</label>
            <select
              style={styles.select}
              value={estado}
              onChange={(e) => setEstado(e.target.value as any)}
            >
              <option value="todas">📋 Todas</option>
              <option value="pagas">✅ Apenas Pagas</option>
              <option value="pendentes">❌ Apenas Pendentes</option>
            </select>
          </div>
        </div>

        <button
          onClick={gerarRelatorio}
          style={styles.buttonPrimary}
          disabled={loading || (tipoRelatorio === 'fornecedor' && !fornecedorId)}
        >
          {loading ? '🔄 A gerar...' : '📊 Gerar Relatório'}
        </button>
      </div>

      {/* Resultado - Relatório Visual na Página */}
      {mostrarRelatorioVisual && resultado && (
        <div style={styles.relatorioCard} className="printable">
          {/* Cabeçalho com Logo */}
          <div style={styles.relatorioHeaderPrint}>
            <img src={LOGO_GESTAHORA} alt="GESTAHORA FATURAS" style={styles.relatorioLogo} />
            <div style={styles.relatorioHeaderInfo}>
              <h3 style={styles.relatorioTitlePrint}>
                {tipoRelatorio === 'fornecedor' ? '📄 Relatório por Fornecedor' : '📊 Relatório Geral'}
              </h3>
              <p style={styles.relatorioPeriodoPrint}>
                {tipoRelatorio === 'fornecedor' && fornecedorId
                  ? fornecedores.find(f => f.id === fornecedorId)?.nome
                  : 'Todos os Fornecedores'}
                <br />
                {meses[mes]} de {ano}
              </p>
            </div>
          </div>

          {/* Dados do Fornecedor (se for relatório por fornecedor) */}
          {tipoRelatorio === 'fornecedor' && fornecedorId && (
            (() => {
              const fornecedor = fornecedores.find(f => f.id === fornecedorId);
              return fornecedor ? (
                <div style={styles.fornecedorInfoBox}>
                  <h4 style={styles.fornecedorInfoTitle}>📋 Dados do Fornecedor</h4>
                  <div style={styles.fornecedorInfoGrid}>
                    <div><strong>Nome:</strong> {fornecedor.nome || '-'}</div>
                    <div><strong>NIF:</strong> {fornecedor.nif || '-'}</div>
                    <div><strong>Telefone:</strong> {fornecedor.telefone || '-'}</div>
                    <div><strong>Email:</strong> {fornecedor.email || '-'}</div>
                    <div><strong>NIB/IBAN:</strong> {fornecedor.nib_iban || '-'}</div>
                    <div><strong>Morada:</strong> {fornecedor.morada || '-'}</div>
                  </div>
                </div>
              ) : null;
            })()
          )}

          {/* Resumo */}
          <div style={styles.resumoPrint}>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total de Faturas</span>
              <span style={styles.resumoValorPrint}>{resultado.resumo.totalFaturas}</span>
            </div>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total</span>
              <span style={styles.resumoValorPrint}>{formatarValor(resultado.resumo.total)}</span>
            </div>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total Pago</span>
              <span style={{ ...styles.resumoValorPrint, color: '#27ae60' }}>
                {formatarValor(resultado.resumo.totalPago)}
              </span>
            </div>
            
            {resultado.resumo.totalNotasCredito !== undefined && (
              <div style={styles.resumoItemPrint}>
                <span style={styles.resumoLabelPrint}>Notas de Crédito</span>
                <span style={{ ...styles.resumoValorPrint, color: '#f39c12' }}>
                  {formatarValor(resultado.resumo.totalNotasCredito)}
                </span>
              </div>
            )}
            
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total Pendente</span>
              <span style={{ ...styles.resumoValorPrint, color: '#e74c3c' }}>
                {formatarValor(resultado.resumo.totalPendente)}
              </span>
            </div>
            
            {resultado.resumo.totalPendenteComAbate !== undefined && (
              <div style={{...styles.resumoItemPrint, background: '#d4edda', border: '2px solid #27ae60'}}>
                <span style={styles.resumoLabelPrint}>Pendente c/ Abate</span>
                <span style={{ ...styles.resumoValorPrint, color: '#155724' }}>
                  {formatarValor(resultado.resumo.totalPendenteComAbate)}
                </span>
              </div>
            )}
          </div>

          {/* Notas de Crédito Disponíveis */}
          {resultado.notasCredito && resultado.notasCredito.length > 0 && (
            <div style={styles.notasCreditoSectionPrint}>
              <h4>📝 Notas de Crédito Disponíveis</h4>
              <div style={styles.notasListPrint}>
                {resultado.notasCredito.map((nc: NotaCredito) => (
                  <div key={nc.id} style={styles.notaItemPrint}>
                    <span>{nc.numero_nota}</span>
                    <span style={styles.notaValorPrint}>{formatarValor(nc.valor)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabela de Faturas */}
          {resultado.faturas.length > 0 ? (
            <div style={styles.tableContainerPrint}>
              <table style={styles.tablePrint}>
                <thead style={styles.tableHeaderPrint}>
                  <tr>
                    <th style={styles.tableCellPrint}>Número</th>
                    <th style={styles.tableCellPrint}>Fornecedor</th>
                    <th style={styles.tableCellPrint}>Valor</th>
                    <th style={styles.tableCellPrint}>Emissão</th>
                    <th style={styles.tableCellPrint}>Vencimento</th>
                    <th style={styles.tableCellPrint}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.faturas.map((fatura: Fatura, index: number) => (
                    <tr 
                      key={fatura.id}
                      style={index % 2 === 0 ? styles.tableRowEvenPrint : styles.tableRowOddPrint}
                    >
                      <td style={styles.tableCellPrint}>{fatura.numero_fatura}</td>
                      <td style={styles.tableCellPrint}>{fatura.fornecedor_nome}</td>
                      <td style={{...styles.tableCellPrint, ...styles.valorPrint}}>{formatarValor(fatura.valor)}</td>
                      <td style={styles.tableCellPrint}>{formatarData(fatura.data_emissao)}</td>
                      <td style={styles.tableCellPrint}>{fatura.data_vencimento ? formatarData(fatura.data_vencimento) : '-'}</td>
                      <td style={styles.tableCellPrint}>
                        <span style={{
                          ...styles.badgePrint,
                          backgroundColor: fatura.pago ? '#d4edda' : '#f8d7da',
                          color: fatura.pago ? '#155724' : '#721c24',
                        }}>
                          {fatura.pago ? '✅ Pago' : '❌ Pendente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.emptyPrint}>Nenhuma fatura encontrada para o período selecionado</p>
          )}

          {/* Footer */}
          <div style={styles.relatorioFooterPrint}>
            <p>GESTAHORA FATURAS - Relatório gerado em {new Date().toLocaleString('pt-PT')}</p>
          </div>

          {/* Botões de ação */}
          <div style={styles.relatorioActions}>
            <button onClick={imprimirRelatorio} style={styles.buttonPrint}>
              🖨️ Imprimir
            </button>
            <button onClick={() => setMostrarRelatorioVisual(false)} style={styles.buttonClose}>
              ❌ Fechar Relatório
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    animation: 'fadeIn 0.3s ease-out',
  },
  title: {
    color: 'white',
    marginBottom: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  filtrosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
  },
  formGroup: {
    marginBottom: '10px',
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 600,
    color: '#333',
    fontSize: '14px',
  },
  select: {
    width: '100%',
    padding: '10px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
    backgroundColor: 'white',
  },
  buttonPrimary: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
  // Estilos para o relatório visual na página
  relatorioCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    border: '1px solid #e0e0e0',
  },
  relatorioHeaderPrint: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '25px',
    paddingBottom: '20px',
    borderBottom: '2px solid #667eea',
  },
  relatorioLogo: {
    width: '120px',
    height: 'auto',
  },
  relatorioHeaderInfo: {
    flex: 1,
  },
  relatorioTitlePrint: {
    margin: '0 0 5px 0',
    color: '#333',
    fontSize: '22px',
  },
  relatorioPeriodoPrint: {
    color: '#666',
    margin: 0,
    fontSize: '14px',
  },
  fornecedorInfoBox: {
    background: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    borderLeft: '4px solid #667eea',
  },
  fornecedorInfoTitle: {
    margin: '0 0 10px 0',
    color: '#667eea',
    fontSize: '16px',
  },
  fornecedorInfoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '8px',
    fontSize: '13px',
    color: '#555',
  },
  resumoPrint: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: '12px',
    marginBottom: '25px',
  },
  resumoItemPrint: {
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'center',
    border: '1px solid #e0e0e0',
  },
  resumoLabelPrint: {
    display: 'block',
    fontSize: '11px',
    color: '#666',
    marginBottom: '5px',
    textTransform: 'uppercase',
  },
  resumoValorPrint: {
    display: 'block',
    fontSize: '18px',
    fontWeight: 700,
    color: '#333',
  },
  notasCreditoSectionPrint: {
    background: '#fff3cd',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #f39c12',
  },
  notasListPrint: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '10px',
  },
  notaItemPrint: {
    background: 'white',
    padding: '8px 12px',
    borderRadius: '4px',
    display: 'flex',
    justifyContent: 'space-between',
    gap: '15px',
    fontSize: '13px',
    border: '1px solid #ddd',
  },
  notaValorPrint: {
    fontWeight: 600,
    color: '#f39c12',
  },
  tableContainerPrint: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  tablePrint: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0',
    fontSize: '13px',
  },
  tableHeaderPrint: {
    backgroundColor: '#2d3748',
    color: 'white',
  },
  tableRowEvenPrint: {
    backgroundColor: '#f7fafc',
  },
  tableRowOddPrint: {
    backgroundColor: 'white',
  },
  tableCellPrint: {
    padding: '12px 10px',
    borderBottom: '1px solid #e0e0e0',
    verticalAlign: 'middle',
  },
  valorPrint: {
    fontWeight: 600,
    color: '#27ae60',
  },
  badgePrint: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 600,
  },
  emptyPrint: {
    textAlign: 'center',
    color: '#999',
    padding: '40px',
  },
  relatorioFooterPrint: {
    marginTop: '25px',
    paddingTop: '15px',
    borderTop: '1px solid #e0e0e0',
    textAlign: 'center',
    fontSize: '12px',
    color: '#999',
  },
  relatorioActions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
  },
  buttonPrint: {
    background: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
  buttonClose: {
    background: '#95a5a6',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
};
