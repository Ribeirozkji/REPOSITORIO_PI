import React from 'react';
import { Card } from 'react-bootstrap';

export default function MetricCard({ title, value, footer }) {
  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <Card.Title>{title}</Card.Title>
        <h3>{value}</h3>
      </Card.Body>
      {footer && <Card.Footer>{footer}</Card.Footer>}
    </Card>
  );
}
