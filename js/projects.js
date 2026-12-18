// projects.js - deobfuscated

document.addEventListener('DOMContentLoaded',()=> {
  _0x2d47ab=document.querySelectorAll('.btn-filter'),_0x2433a9=document.querySelectorAll('.project-card');
  _0x2d47ab.forEach(_0xf19f1c=> {
    _0xf19f1c.addEventListener('click',()=> {
      _0x2d47ab.forEach(_0x2fa7df=>_0x2fa7df.classList.remove('active')),_0xf19f1c.classList.add('active');
      const _0x2da926=_0xf19f1c.dataset.filter;
      _0x2433a9.forEach(_0x1fd42d=> {
        _0x593534=_0x1fd42d.dataset.category||'',_0x3a4509=_0x593534.split(' ');
        _0x2da926==='all'||_0x3a4509.includes(_0x2da926)?(_0x1fd42d.style.display='flex',_0x1fd42d.style.animation='none',_0x1fd42d.offsetHeight,_0x1fd42d.style.animation='fadeIn 0.5s ease-out forwards'):_0x1fd42d.style.display='none';

      });

    });

  });

});
