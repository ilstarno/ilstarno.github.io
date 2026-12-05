import React from 'react';
import ThemeSelect from './ThemeSelect.jsx';
import ListenDialog from './ListenDialog.jsx';
import AgentDialog from './AgentDialog.jsx';
import './tools.css';

export default function Tools({ paper, title }) {
  return (
    <div className="reader-tools">
      <ThemeSelect />
      {paper && <ListenDialog />}
      {paper && <AgentDialog title={title} />}
    </div>
  );
}
