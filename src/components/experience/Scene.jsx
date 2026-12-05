import React, { Component, useEffect, useState } from 'react';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed:true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
export default function Scene(){
  const [Model,setModel] = useState(null);
  useEffect(()=>{
    let active=true;
    import('./Monolith.jsx').then(module=>{if(active)setModel(()=>module.default)}).catch(()=>{});
    return ()=>{active=false};
  },[]);
  return <div className="experience-canvas">{Model && <Boundary><Model/></Boundary>}</div>;
}
