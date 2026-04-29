const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());

const TOKEN = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiMjFhZjRhODRkMTVhODE4MWFkOWVmYWM5M2FjNTE5NDNhZjZlNGVhNzYxNjg1Zjg0MzYyOWU1YTNmZGFiOTRmMmQ3NjIxMGM4YzVmODZlM2MiLCJpYXQiOjE3Nzc1MDQyNzYuNTQzNDg2LCJuYmYiOjE3Nzc1MDQyNzYuNTQzNDg3LCJleHAiOjE4MDkwNDAyNzYuNTMxOSwic3ViIjoiYTFhOTdjZmYtYTRlNy00NGQ0LWJkYmItNWNiY2RiYTQ0YzEzIiwic2NvcGVzIjpbImNhcnQtcmVhZCIsImNhcnQtd3JpdGUiLCJzaGlwcGluZy1jYWxjdWxhdGUiLCJzaGlwcGluZy1jb21wYW5pZXMiXX0.VpklfbACOKLVvzT0T4luIZzRfzAXEpa8Psuc4qQ6a2u8wPePNe4Xoodx-dOTjJ4I6mZF-qzrx-72pdjVMTqBJMOTAsv2mZ24xbgCyMGTGQl3sm2rrpK51LtcK9g_E8QqFeXgc2p85MwronrBq0Ik9-32lG0ATkKaaeL02Bec75iZ5vDBsUlbYbc1k7LPhTIsSQWXkob9IMQPKvIsBuo5GyqhUt43Uxtyk-ScVc3Z1Sjf0JDAJ03lSxYxpixLSe7t0RAAjyUBJYC9r09f-1EmqieQrUzo3DnMJUF4Rws5HOt4Tc6aSdzTYUYvByKtg663tN_eXc5B2ywUyVDexOvrkTGghh-6Ti8Iq0c80cmNVZ7tJV2kGgmEYyMmcI1htUcuD2hFa4jvD2yM9VWlKYDC9W1C_rc4wWG2s1W0GLA73D8-rdkQDjvz1Ek0t2OcFTexgPQgzrQB57-xwkFZo_vCiVTc5zhSsxu1u5HJslJkIjrMD-48MyQriDM5pwWPGEw9JQ1fN6q7i5-bk6WVBEq2AcBLKRWLxafeCRIx4t_m08AjOTVpgZAeGS84Xwr1ifWVyxCIVdZTYVE8DMdBnX9fHfZRpW4jXSsNFg_aMwHTnjAV_S4G7U8JlPK3YWfBCF3aA2VL3gLlJI1y0edC7UDKpprkf0dfmaH3Y7A7ArVmuoU';

app.post('/frete', async (req, res) => {
  const { cep, valor = 489.90 } = req.body;
  const cepLimpo = String(cep).replace(/\D/g, '');
  if (cepLimpo.length !== 8) return res.status(400).json({ erro: 'CEP invalido' });
  const payload = {
    from: { postal_code: '83010000' },
    to: { postal_code: cepLimpo },
    package: { height: 25, width: 47, length: 58, weight: 5.0 },
    options: { receipt: false, own_hand: false, insurance_value: valor },
    services: '',
  };
  try {
    const response = await fetch('https://melhorenvio.com.br/api/v2/me/shipment/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${TOKEN}`,
        'User-Agent': 'Aplicacao edufer/1.0 (contato@edufer.com.br)'
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    console.log('Resposta API:', JSON.stringify(data).slice(0, 300));
    if (!response.ok) return res.status(500).json({ erro: 'Erro API', detalhe: data });
    const opcoes = data.filter(op => !op.error).map(op => ({
      nome: op.name,
      transportadora: op.company?.name || '-',
      preco: parseFloat(op.price).toFixed(2),
      prazo_texto: op.delivery_time + ' dias uteis'
    })).sort((a, b) => parseFloat(a.preco) - parseFloat(b.preco));
    return res.json({ opcoes });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno', detalhe: err.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'ok' }));
app.listen(3001, () => console.log('Servidor rodando na porta 3001'));