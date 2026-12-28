// Lectures matched to units by their YouTube titles. B = Dr K Badari Nath, P = Prapulla S B (RVCE).
const lecturers={B:['Dr K Badari Nath','https://www.youtube.com/@drkbadarinath4636'],P:['Prapulla S B','https://www.youtube.com/@prapullasb1010']};
const lectures={
'1A':[['z9HdJqzByRE','32-bit single precision floating point, excess 127','26:53','P'],['BpnGixj1qFA','IEEE 754 single precision','24:32','B'],['6WkCwT7z28Y','Booth’s algorithm','14:24','P'],['g9EfG4errTU','Binary arithmetic and Booth’s multiplication','1:08:22','P'],['iX8u9MRtlOY','Binary division, restoring and non-restoring','48:10','P']],
'1B':[['Wbo0rDwpqNc','Simplification using K-maps','20:30','P'],['ji7EbeKbww8','K-maps and their simplification','17:12','P'],['rX2dPQmFAF8','Quine–McCluskey method','43:09','B'],['4yenaTimgGM','Simplifying with the QM method','10:04','P'],['1jefQbLQH-g','Variable-entered map: procedure','6:22','P'],['2Yv4vOoNBQk','Variable-entered map technique','12:06','P'],['jhILL7hGS4g','Variable-entered map, part 1','25:56','P'],['bLTvwFLDvtg','Variable-entered map, part 2','15:27','P'],['CGuimGmi4Vs','Gray code and why it matters','8:49','P'],['qKwf35yl9As','Binary to Gray converter with IC 74139','2:40','P']],
'2A':[['u8xQZxZ4Rr8','Full adder using a multiplexer IC','4:12','P']],
'3B':[['bUSdlNrKptk','SR latch','16:56','P'],['XipN5nchNsc','SR latch with NAND gates, characteristic and excitation','11:27','P'],['yBT1xkflzsY','S′R′, JK and T latches','18:27','P'],['dykWEm6dRhI','D latch','8:12','P'],['4UW7z81om0U','Edge-triggered D flip-flop','14:09','P'],['4s4T3SdxAjc','Master–slave JK flip-flop','8:22','P'],['vuG1yO6ZOqk','0’s and 1’s catching problem','6:33','P'],['-n2JrcB5gLk','Conversion from SR to JK','8:18','P'],['-bClqBGXMT0','Universal shift register in Logisim','13:16','B'],['f7DderC8bSg','Design of synchronous counters','25:43','B'],['Vaawb8TEYZM','Self-correcting synchronous counters','21:30','B'],['yAv3Q2JcJko','Design of asynchronous counters','27:41','B']],
'3A':[['eu-TCtj197Y','Mealy and Moore models','35:57','B'],['xzY5tqL3pfM','Design of synchronous sequential circuits','2:46:24','P'],['D1jilm3dOtg','State assignment rules','45:41','P'],['WwwaYycTEc4','State reduction by row elimination','7:48','P'],['gQ6QGbTEuH4','State reduction by the implication method','11:40','P']],
'4':[['ETDbvq_DHjw','Unit 4, lecture 1 (2024)','1:21:30','B'],['v4J1Cpr_XUw','Unit 4, lecture 2 (2024)','1:08:10','B'],['l3vulaWCOKo','Machine language basics 1','55:48','B'],['oJwYWJA5tAc','Machine language basics 2','41:22','B'],['_N0hpkmTnG4','Machine language basics 3','1:04:20','B']],
'5A':[['mmykWRNjPns','Unit 5, processor design (2024)','1:15:06','B'],['aJx0Lhxp2MQ','Processor design basics 1','46:44','B'],['LLKEz2vjAm8','Processor design basics 2','1:13:50','B'],['NNRLZNNECZE','4-bit CPU design in Logisim, part 1','55:40','B'],['WQ-PJr8y3vQ','4-bit CPU design in Logisim, part 2','1:20:25','B']],
'5B':[['KvfTy5X4v0Q','CS234AI memory design','45:04','P'],['Npu46zahzRs','Memory design basics','1:20:35','B']]
};
const lectureCount=Object.values(lectures).flat().length;
const lectureGrid=unit=>'<div class="lectures">'+lectures[unit].map(([id,title,length,who])=>
  '<article class="lecture"><button type="button" data-video="'+id+'" aria-label="Play '+title+'"><img src="https://i.ytimg.com/vi/'+id+'/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span class="len">'+length+'</span></button>'+
  '<h3>'+title+'</h3><p>'+lecturers[who][0]+'. <a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">Watch on YouTube</a></p></article>').join('')+'</div>';
// The player is only loaded once a video is pressed, so opening a page contacts no player.
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-video]');if(!b)return;
  const frame=document.createElement('iframe');
  frame.src='https://www.youtube-nocookie.com/embed/'+b.dataset.video+'?autoplay=1';
  frame.title=b.getAttribute('aria-label');frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  b.replaceWith(frame);
});
export {lectures,lecturers,lectureCount,lectureGrid};
