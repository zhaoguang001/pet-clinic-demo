const paths={
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4.1" cy="10" rx="2.4" ry="3.3" transform="rotate(-24 4 10)"/><ellipse cx="9" cy="5.7" rx="2.4" ry="3.4"/><ellipse cx="15.4" cy="5.7" rx="2.4" ry="3.4"/><ellipse cx="20" cy="10" rx="2.4" ry="3.3" transform="rotate(24 20 10)"/><path d="M5 16Q12 5 19 16C22 22 16 22 12 20.5C8 22 2 22 5 16"/></g>',
  hospital:'M5 21V5q0-2 2-2h10q2 0 2 2v16M2 21h20M9 21v-6h6v6M12 6v5M9.5 8.5h5',
  calendar:'M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  list:'M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4',
  home:'M3 12h7V3H3ZM14 8h7V3h-7ZM14 21h7v-9h-7ZM3 21h7v-5H3Z',
  users:'M2 20a7 6 0 0 1 14 0M9 4a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 8m2 3q4 1 4 5',
  plus:'M12 5v14M5 12h14',close:'M5 5l14 14M5 19 19 5',down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',
  pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  time:'M12 7v5l3 2M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',
  scope:'M6 4H4v5a5 5 0 0 0 10 0V4h-2M9 14v2a5 5 0 0 0 10 0v-3M21.5 10.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
  shot:'M15 3l6 6M18 6l-3 3M10 6l8 8M12 8l-8 8 4 4 8-8M6 18l-4 4m6-10 2 2',
  shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM9 11h6m-3-3v6',
  drop:'M12 2Q5 11 5 14a7 7 0 1 0 14 0Q19 11 12 2M9 14q0 2 2 3',
  ok:'M4 12l5 5L20 6',reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',swap:'M3 8h17l-4-4M21 16H4l4 4',
  building:'M3 21V8h7v13M10 21V3h10v18M2 21h20M14 7h2m-2 4h2m-2 4h2M6 12h1m-1 4h1',
  edit:'M4 16L17 3l4 4L8 20l-5 1ZM14 6l4 4'
};
function icon(key,n=18){
  const p=paths[key];
  return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p.startsWith('<')?p:'<path d="'+p+'"/>'}</svg>`;
}
function face(p){
  const cat=p.type==='猫';
  return `<svg aria-hidden="true" class="face" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="24" fill="${cat?'#e6eef8':'#fff0d7'}"/>
  <g stroke="#684b3d" stroke-linejoin="round" stroke-width="1.3">
  ${cat?'<path fill="#fff" d="M9 27L11 10L20 16H28L37 10L39 27C39 43 9 43 9 27Z"/><path fill="#b8b2ad" stroke="none" d="M11 24L12 12L20 17L25 17Q22 25 11 24M31 16L36 12L37 22Z"/>':'<path fill="#ffbd5c" d="M11 24Q3 0 20 15H28Q45 0 37 24C43 44 5 44 11 24Z"/><path fill="white" stroke="none" d="M12 30Q22 30 24 17Q26 30 36 30C31 40 17 40 12 30"/>'}
  <path fill="none" d="M20 31Q22 33 24 30Q26 33 28 31"/>
  <g fill="#402e29"><ellipse cx="17" cy="25" rx="1" ry="1.6"/><ellipse cx="31" cy="25" rx="1" ry="1.6"/><path d="M22 28h4l-2 2Z"/></g></g></svg>`;
}
