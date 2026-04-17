const mysql = require('mysql2')
const mqtt = require('mqtt')
const fs = require('fs')

// 🔹 conexão com banco
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'iotdb'
})

db.connect(err => {
  if (err) {
    console.error('Erro ao conectar no MySQL ❌:', err)
  } else {
    console.log('Conectado ao MySQL 🚀')
  }
})

// 🔹 conexão MQTT (AWS IoT Core)
const client = mqtt.connect({
  host: 'a2m3zgqvw6po1r-ats.iot.us-east-1.amazonaws.com',
  port: 8883,
  protocol: 'mqtts',
  key: fs.readFileSync('./private.key'),
  cert: fs.readFileSync('./certificate.pem'),
  ca: fs.readFileSync('./AmazonRootCA1.pem'),
  rejectUnauthorized: true
})

// 🔹 quando conecta
client.on('connect', () => {
  console.log('Conectado ao IoT Core 🔥')
  client.subscribe('sensor/dados')
})

// 🔹 erro MQTT
client.on('error', (err) => {
  console.error('Erro MQTT ❌:', err)
})

// 🔹 conexão fechada
client.on('close', () => {
  console.log('Conexão MQTT fechada ❌')
})

// 🔹 recebendo mensagens
client.on('message', (topic, message) => {
  const valor = message.toString()

  console.log('Recebido:', valor)

  db.query(
    'INSERT INTO dados (valor) VALUES (?)',
    [valor],
    (err) => {
      if (err) {
        console.error('Erro ao salvar ❌:', err)
      } else {
        console.log('Salvo no banco 💾')
      }
    }
  )
})
