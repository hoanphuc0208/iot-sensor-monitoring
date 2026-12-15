const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const READINGS_QUEUE = 'sensor_readings_queue';
const ALERTS_EXCHANGE = 'sensor_alerts_exchange';

async function createChannel() {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertQueue(READINGS_QUEUE, { durable: true });
  await channel.assertExchange(ALERTS_EXCHANGE, 'fanout', { durable: false });

  return { connection, channel };
}

module.exports = {
  createChannel,
  READINGS_QUEUE,
  ALERTS_EXCHANGE,
};
