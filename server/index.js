const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');
const path = require('path');

const serviceAccountPath = path.resolve(__dirname, '..', 'ServiceAccountKey.json');
const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

console.log('Firebase initialized successfully');

const db = admin.firestore();
const appointmentsCol = db.collection('appointments');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/api/appointments', async (req, res) => {
  try {
    const { doctorId } = req.query;
    let query = appointmentsCol.orderBy('bookingDate', 'desc');
    if (doctorId) query = query.where('doctorId', '==', doctorId);

    const snapshot = await query.get();
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const data = req.body;
    data.createdAt = admin.firestore.FieldValue.serverTimestamp();

    const docRef = await appointmentsCol.add(data);
    const docSnap = await docRef.get();
    res.status(201).json({ id: docRef.id, ...docSnap.data() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

app.get('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await appointmentsCol.doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
});

app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await appointmentsCol.doc(id).delete();
    res.status(200).json({ message: 'Appointment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
