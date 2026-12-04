"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Disc3, Instagram, Menu, Pause, Play, Volume2, X, Youtube } from "lucide-react";
import { musicLinks } from "@/lib/content";
import { mediaAppearances } from "@/lib/media";
import { useLocale } from "./components/LocaleProvider";
import SiteHeader from "./components/SiteHeader";

const heroSlides = [
 {image:"/images/Mr%20bow%20hero.jpg",eyebrow:"MR. BOW / THE ARTIST",line:"MÚSICA. IDENTIDADE. LEGADO.",description:"Uma voz que transforma cada palco numa experiência.",href:"#musica",cta:"DESCOBRIR A MÚSICA"},
 {image:"/images/Golden%20Wedding%20Serenade_Easy-Resize.com.jpg",eyebrow:"MR. BOW / THE MOMENTS",line:"MOMENTOS PARA SEMPRE.",description:"A emoção da música nos dias que ficam para sempre.",href:"#booking",cta:"CONTRATAR PARA UM EVENTO"}
] as const;
const crowd = "/images/setion%203.jpg";
const liveSlides = [
 {image:"/images/setion%203.jpg",eyebrow:"DOS GRANDES PALCOS ÀS MULTIDÕES",headline:"O PALCO",accent:"É NOSSO.",description:"A energia dos grandes concertos. A música que aproxima milhares de pessoas e transforma cada espectáculo numa memória inesquecível.",cta:"VER PRÓXIMOS ESPECTÁCULOS",href:"/espectaculos#agenda-oficial",position:"center center"},
 {image:"/images/Golden%20Wedding%20Serenade_Easy-Resize.com.jpg",eyebrow:"O AMOR TAMBÉM TEM BANDA SONORA",headline:"MOMENTOS",accent:"PARA SEMPRE.",description:"Há momentos que merecem ser vividos com emoção. Mr. Bow dá voz aos casamentos e às celebrações que ficam para sempre.",cta:"CONTRATAR PARA CASAMENTO",href:"#booking",position:"center center"}
] as const;

function Reveal({children,className="",delay=0}:{children:React.ReactNode;className?:string;delay?:number}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=ref.current;
    if(!element)return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){element.classList.add("is-visible");return;}
    const observer=new IntersectionObserver(([entry])=>{element.classList.toggle("is-visible",entry.isIntersecting);},{threshold:0.12,rootMargin:"0px 0px -6% 0px"});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={ref} className={`reveal ${className}`} style={{transitionDelay:`${delay}ms`}}>{children}</div>;
}
export default function Home(){
 const {locale}=useLocale();
 const [brandsPaused,setBrandsPaused]=useState(false);
 const bookingMessage=locale==="en"
  ?"Hello, I would like information about booking Mr. Bow for an event."
  :locale==="ts"
   ?"Avuxeni, ndzi lava vuxokoxoko bya ku hira Mr. Bow eka nkhuvo."
   :"Olá, gostaria de solicitar informações para contratar o Mr. Bow para um evento.";

 const [open,setOpen]=useState(false);
 const [progress,setProgress]=useState(0);
 const [scrolled,setScrolled]=useState(false);
 const audioRef=useRef<HTMLAudioElement>(null);
 const fadeTimerRef=useRef<number|null>(null);
 const manualPlaybackRef=useRef(false);
 const heroAudioEligibleRef=useRef(true);
 const [heroAudioEligible,setHeroAudioEligible]=useState(true);
 const [audioPlaying,setAudioPlaying]=useState(false);
 const [audioReady,setAudioReady]=useState(false);
 const [audioInviteDismissed,setAudioInviteDismissed]=useState(false);
 const targetVolume=.35;
 const fadeDuration=2000;
 const clearAudioFade=()=>{
  if(fadeTimerRef.current!==null){
   window.clearInterval(fadeTimerRef.current);
   fadeTimerRef.current=null;
  }
 };
 const fadeAudio=(target:number,duration:number,after?:()=>void)=>{
  const audio=audioRef.current;
  if(!audio)return;
  clearAudioFade();
  const start=performance.now();
  const initial=audio.volume;
  fadeTimerRef.current=window.setInterval(()=>{
   const t=Math.min(1,(performance.now()-start)/duration);
   const eased=t*t*(3-2*t);
   audio.volume=Math.max(0,Math.min(1,initial+(target-initial)*eased));
   if(t>=1){clearAudioFade();after?.();}
  },50);
 };
 const pauseSiteAudio=()=>{
  const audio=audioRef.current;
  if(!audio||audio.paused)return;
  manualPlaybackRef.current=false;
  fadeAudio(0,fadeDuration,()=>{audio.pause();});
 };
 const playSiteAudio=async()=>{
  const audio=audioRef.current;
  if(!audio||!heroAudioEligibleRef.current)return;
  setAudioInviteDismissed(true);
  manualPlaybackRef.current=true;
  try{
   if(audio.ended)audio.currentTime=0;
   if(audio.paused){audio.volume=0;await audio.play();}
   if(!heroAudioEligibleRef.current){
    audio.pause();
    manualPlaybackRef.current=false;
    return;
   }
   fadeAudio(targetVolume,fadeDuration);
  }catch{
   manualPlaybackRef.current=false;
   // O áudio requer autorização explícita do visitante.
  }
 };
 const toggleSiteAudio=()=>{
  const audio=audioRef.current;
  if(!audio||!heroAudioEligibleRef.current)return;
  setAudioInviteDismissed(true);
  if(!audio.paused){
   // Impede que um segundo clique durante o fade-out volte a activar o som.
   if(manualPlaybackRef.current)pauseSiteAudio();
   else{clearAudioFade();audio.pause();audio.volume=0;}
  }else{void playSiteAudio();}
 };
 useEffect(()=>{
  const audio=audioRef.current;
  const hero=heroPanelRef.current;
  if(!audio||!hero)return;
  audio.volume=0;
  const onPlay=()=>setAudioPlaying(true);
  const onPause=()=>setAudioPlaying(false);
  const onEnded=()=>{
   clearAudioFade();
   manualPlaybackRef.current=false;
   audio.volume=0;
   setAudioPlaying(false);
  };
  const onCanPlay=()=>setAudioReady(true);
  const updateHeroAvailability=()=>{
   const bounds=hero.getBoundingClientRect();
   // Começa a saída suave ainda dentro do Hero, antes de surgir a secção seguinte.
   const eligible=bounds.top<window.innerHeight*.45&&bounds.bottom>window.innerHeight*.42;
   if(eligible===heroAudioEligibleRef.current)return;
   heroAudioEligibleRef.current=eligible;
   setHeroAudioEligible(eligible);
   if(!eligible){
    manualPlaybackRef.current=false;
    if(!audio.paused)fadeAudio(0,fadeDuration,()=>audio.pause());
   }
   // Ao regressar ao Hero nunca se retoma a música automaticamente.
  };
  audio.addEventListener("play",onPlay);
  audio.addEventListener("pause",onPause);
  audio.addEventListener("ended",onEnded);
  audio.addEventListener("canplay",onCanPlay);
  window.addEventListener("scroll",updateHeroAvailability,{passive:true});
  window.addEventListener("resize",updateHeroAvailability);
  updateHeroAvailability();
  return()=>{
   clearAudioFade();
   window.removeEventListener("scroll",updateHeroAvailability);
   window.removeEventListener("resize",updateHeroAvailability);
   audio.removeEventListener("play",onPlay);
   audio.removeEventListener("pause",onPause);
   audio.removeEventListener("ended",onEnded);
   audio.removeEventListener("canplay",onCanPlay);
  };
 },[]);
  const mobileMenuRef=useRef<HTMLDivElement>(null);
 const mobileMenuButtonRef=useRef<HTMLButtonElement>(null);
 const heroTouchStart=useRef<number|null>(null);
 const liveTouchStart=useRef<number|null>(null);
 const handleSwipe=(start:{current:number|null},endX:number,onSwipe:(direction:number)=>void)=>{
  if(start.current===null)return;
  const difference=endX-start.current;
  start.current=null;
  if(Math.abs(difference)>=55)onSwipe(difference<0?1:-1);
 };
 const [heroSlide,setHeroSlide]=useState(0);
 const [heroPaused,setHeroPaused]=useState(false);
 const [heroVisible,setHeroVisible]=useState(true);
 const [heroProgress,setHeroProgress]=useState(0);
 const heroElapsed=useRef(0);
 const heroPanelRef=useRef<HTMLElement>(null);
 const heroDuration=7000; // duração do slide de artista
 const changeHeroSlide=(index:number)=>{
  setHeroSlide((index+heroSlides.length)%heroSlides.length);
  heroElapsed.current=0;
  setHeroProgress(0);
 };
 useEffect(()=>{
  const element=heroPanelRef.current;
  if(!element)return;
  const observer=new IntersectionObserver(([entry])=>setHeroVisible(entry.isIntersecting),{threshold:.16});
  observer.observe(element);
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!heroVisible||heroPaused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let previous=performance.now();
  const timer=window.setInterval(()=>{
   const now=performance.now();
   const duration=heroSlide===1&&window.matchMedia("(max-width: 760px)").matches?11000:heroDuration;
   heroElapsed.current+=Math.min(now-previous,250);
   previous=now;
   if(heroElapsed.current>=duration){
    heroElapsed.current=0;
    setHeroSlide(i=>(i+1)%heroSlides.length);
   }
   setHeroProgress(Math.min(100,heroElapsed.current/duration*100));
  },70);
  return()=>window.clearInterval(timer);
 },[heroVisible,heroPaused,heroSlide]);
 const [liveSlide,setLiveSlide]=useState(0);
 const [livePaused,setLivePaused]=useState(false);
 const [liveProgress,setLiveProgress]=useState(0);
 const liveElapsed=useRef(0);
 const livePanelRef=useRef<HTMLElement>(null);
 const [liveVisible,setLiveVisible]=useState(false);
 const liveDuration=7000;
 const changeLiveSlide=(index:number)=>{
  setLiveSlide((index+liveSlides.length)%liveSlides.length);
  liveElapsed.current=0;
  setLiveProgress(0);
 };
 useEffect(()=>{
  const panel=livePanelRef.current;
  if(!panel)return;
  const observer=new IntersectionObserver(([entry])=>setLiveVisible(entry.isIntersecting),{threshold:.2});
  observer.observe(panel);
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!liveVisible||livePaused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let previous=performance.now();
  const timer=window.setInterval(()=>{
   const now=performance.now();
   liveElapsed.current+=Math.min(now-previous,250);
   previous=now;
   if(liveElapsed.current>=liveDuration){
    liveElapsed.current%=liveDuration;
    setLiveSlide(i=>(i+1)%liveSlides.length);
   }
   setLiveProgress(Math.min(100,liveElapsed.current/liveDuration*100));
  },60);
  return()=>window.clearInterval(timer);
 },[liveVisible,livePaused]);
 useEffect(()=>{
  let raf=0;
  const update=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-window.innerHeight;setProgress(max>0?window.scrollY/max*100:0);setScrolled(window.scrollY>24);});};
  update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[]);
 useEffect(()=>{
  document.body.style.overflow=open?"hidden":"";
  if(!open)return()=>{document.body.style.overflow="";};
  const menu=mobileMenuRef.current;
  const focusable=()=>Array.from(menu?.querySelectorAll<HTMLAnchorElement>('a[href]')??[]);
  const first=focusable()[0];
  first?.focus();
  const onKeyDown=(event:KeyboardEvent)=>{
   if(event.key==="Escape"){setOpen(false);mobileMenuButtonRef.current?.focus();return;}
   if(event.key!=="Tab")return;
   const links=focusable();
   if(!links.length)return;
   const previous=links[0],last=links[links.length-1];
   if(event.shiftKey&&document.activeElement===previous){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();previous.focus();}
  };
  document.addEventListener("keydown",onKeyDown);
  return()=>{document.body.style.overflow="";document.removeEventListener("keydown",onKeyDown);};
 },[open]);
 return <>
  <audio ref={audioRef} src="/images/Mr.%20Bow%20-%20Xisuti%20Xamina.mp3" preload="none" aria-label="Mr. Bow — Xisuti Xamina"/>
  {heroAudioEligible&&<>
   {!audioPlaying&&!audioInviteDismissed&&!scrolled&&<div className="audio-invite" aria-hidden="true"><span>ACTIVA A EMOÇÃO.</span><strong>OUVE MR. BOW!</strong><span className="audio-invite-arrow">↘</span></div>}
   <button type="button" className={`site-audio-toggle ${audioPlaying?"is-playing":""}`} onClick={toggleSiteAudio} aria-label={audioPlaying?"Pausar música ambiente":"Reproduzir música ambiente"} aria-pressed={audioPlaying} title={audioPlaying?"Pausar música":"Ouvir Mr. Bow"}>
    <span className="site-audio-icon">{audioPlaying?<Pause size={18} fill="currentColor"/>:<Volume2 size={19}/>}</span>
    <span className="site-audio-info"><strong>MR. BOW</strong><small>{audioPlaying?"A TOCAR · XISUTI XAMINA":audioReady?"ACTIVAR MÚSICA":"OUVIR MÚSICA"}</small></span>
   </button>
  </>}
  <div className="reading-progress" style={{width:`${progress}%`}}/>
  <SiteHeader home scrolled={scrolled} menuOpen={open} onMenuChange={setOpen} menuRef={mobileMenuRef} menuButtonRef={mobileMenuButtonRef}/>
  <main>
   <section className={`hero hero-cinematic-slider ${heroPaused||!heroVisible?"is-paused":""}`} id="inicio" ref={heroPanelRef} onMouseEnter={()=>setHeroPaused(true)} onMouseLeave={()=>setHeroPaused(false)} onFocusCapture={()=>setHeroPaused(true)} onBlurCapture={()=>setHeroPaused(false)} onTouchStart={e=>{heroTouchStart.current=e.touches[0]?.clientX??null;}} onTouchEnd={e=>handleSwipe(heroTouchStart,e.changedTouches[0]?.clientX??0,direction=>changeHeroSlide(heroSlide+direction))} onTouchCancel={()=>{heroTouchStart.current=null;}} aria-label="Destaques de Mr. Bow">
    {heroSlides.map((slide,index)=><div key={slide.image} className={`hero-slide-photo ${heroSlide===index?"is-active":""}`} aria-hidden="true">
      {(index===0 || heroSlide===index) && <Image
        src={slide.image}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        priority={index===0}
        loading={index===0 ? undefined : "lazy"}
        style={{objectFit:"cover",objectPosition:index===1?"50% 49%":"60% 42%"}}
      />}
    </div>)}
    <div className="hero-grain" aria-hidden="true"/>
    <div className="hero-title-wrap hero-title-only">
     <h1 className="hero-title"><span className="hero-first">MR<span className="hero-period">.</span></span><span className="hero-second">BOW</span></h1>
    </div>
    <div key={heroSlide} className="hero-slide-story" aria-live="polite">
     <span className="hero-story-eyebrow">{heroSlides[heroSlide].eyebrow}</span>
     <strong>{heroSlides[heroSlide].line}</strong>
     <p>{heroSlides[heroSlide].description}</p>
     <a href={heroSlides[heroSlide].href}>{heroSlides[heroSlide].cta} <ArrowUpRight size={18}/></a>
    </div>
    <div className="hero-slider-controls" aria-label="Navegação dos destaques">
     {heroSlides.map((slide,index)=><button key={slide.image} type="button" className={`hero-slider-dot ${index===heroSlide?"is-active":""}`} aria-label={`Mostrar destaque ${index+1}`} aria-pressed={index===heroSlide} onClick={()=>changeHeroSlide(index)}><span className="hero-slider-track"><span className="hero-slider-fill" style={{width:index===heroSlide?`${heroProgress}%`:"0%"}}/></span></button>)}
    </div>
   </section>

   <section className="artist-section artist-section-editorial" id="artista">
    <div className="artist-portrait-stage artist-archive-stage">
     <div className="artist-evolution-photos">
      <figure className="artist-archive-frame">
       <Image src="/images/Mr%20bow%20old%20pinrure.jpg" alt="Mr. Bow nos primeiros anos da sua carreira" className="artist-archive-photo" width={833} height={1042} sizes="(max-width: 760px) 42vw, 25vw" loading="lazy" />
       <figcaption>MR. BOW <span>— OS PRIMEIROS ANOS</span></figcaption>
      </figure>
      <figure className="artist-now-frame">
       <div className="artist-now-portrait"><Image src="/images/Mr%20bow%2003.jpg" alt="Fotografia mais recente de Mr. Bow" width={1161} height={1800} sizes="(max-width: 760px) 42vw, 25vw" loading="lazy" /></div>
       <figcaption>MR. BOW <span>— HOJE</span></figcaption>
      </figure>
     </div>
    </div>
    <div className="artist-copy">
     <span className="eyebrow">04 / THE MAN BEHIND THE MUSIC</span>
     <Reveal><h2>UMA HISTÓRIA<br/>ALÉM DOS<br/>PALCOS<span>.</span></h2></Reveal>
     <Reveal delay={100}>
      <div className="artist-biography">
       <p>Antes de se tornar Mr. Bow, Salvador Pedro Maiaze era um jovem de Manjacaze, na província de Gaza, com uma paixão pela música e a determinação de construir o seu próprio caminho.</p>
       <p>Deixou a terra natal à procura de oportunidades e, em Maputo, conciliou diferentes trabalhos com o sonho de viver da música. Chegou a vender produtos no mercado para financiar as suas primeiras gravações, num percurso marcado por desafios, sacrifícios e decisões que moldaram a sua trajectória.</p>
       <p>Com o tempo, encontrou na sua identidade cultural uma das maiores forças da sua expressão artística, transformando as raízes moçambicanas numa assinatura musical reconhecida dentro e fora do País.</p>
       <p>Hoje, para além do artista, existe um homem cuja história também se constrói na família, no empreendedorismo e na vontade de abrir caminhos para outros.</p>
       <p className="artist-conclusion">Do jovem Salvador ao King Bow, há uma história que vai muito além da música.</p>
       <a className="artist-story-button" href="/historia">CONHECER A HISTÓRIA COMPLETA <ArrowUpRight size={19}/></a>
      </div>
     </Reveal>
    </div>
   </section>

   <section className="music-showcase" id="musica">
    <div className="music-showcase-inner">
     <div className="music-meta"><span>01 / THE MUSIC</span><span className="music-meta-right">MR. BOW — DESTAQUES DA DISCOGRAFIA</span></div>
     <div className="music-hero-composition">
      <Reveal className="music-heading"><div><span className="music-eyebrow"><Disc3 size={16}/> O SOM DE MR. BOW</span><h2>OUVE.<br/><em>SENTE.</em><br/>VIVE.</h2></div><p>As canções que nos aproximam. A emoção que se transforma em memória colectiva.</p></Reveal>
      <div className="music-mosaic" aria-label="Galeria de fotografias dos espectáculos de Mr. Bow">
       {[
        {image:"/images/01%20%3A%20PU%CC%81BLICO%20EM%20E%CC%82XTASE.jpeg",label:"01 / PÚBLICO EM ÊXTASE",name:"Público a vibrar",className:"music-mosaic-crowd"},
        {image:"/images/02%20%3A%20EM%20PALCO.jpeg",label:"02 / EM PALCO",name:"Actuação ao vivo",className:"music-mosaic-stage"},
        {image:"/images/03%20%3A%20A%20ENERGIA.jpeg",label:"03 / A ENERGIA",name:"Fãs a celebrar",className:"music-mosaic-fans"},
        {image:"/images/04%20_%20ATMOSFERA_Easy-Resize.com.jpg",label:"04 / ATMOSFERA",name:"Ambiente de espectáculo",className:"music-mosaic-atmosphere"}
       ].map((photo,i)=><Reveal key={photo.label} className={`music-mosaic-cell ${photo.className}`} delay={i*95}>
        <Image src={photo.image} alt={photo.name+" nos espectáculos de Mr. Bow"} width={1600} height={1400} sizes="(max-width: 760px) 80vw, (max-width: 1200px) 35vw, 22vw" loading="lazy" />
        <span className="music-mosaic-label">{photo.label}</span>
       </Reveal>)}
      </div>
     </div>
     <div className="release-topline"><div><span className="release-small">ÁLBUNS EM DESTAQUE</span><h3>DISCOGRAFIA <i>DE MR. BOW</i></h3></div><a className="home-feature-button" href="/discografia">VER DISCOGRAFIA COMPLETA <ArrowUpRight size={18}/></a></div>
     <div className="albums-rail" aria-label="Três álbuns em destaque">
      {[
       {number:"01",image:"/images/Album%201.jpeg",title:"MR ROMANTIC",url:"https://open.spotify.com/album/1yVE3BEW9Zq49flWW4qQA9"},
       {number:"02",image:"/images/Album%202.jpg",title:"STORY OF MY LIFE",url:"https://open.spotify.com/album/3Q8MgnqfJXtUMwsQazxaHu"},
       {number:"03",image:"/images/Album%203.jpg",title:"STRONG SHANGANE",url:"https://open.spotify.com/album/58X9KqhtuVPTp1sJgMiSdK"}
      ].map((album,index)=><Reveal className="album-card" key={album.number} delay={index*105}>
        <a className="album-artwork" href={album.url} target="_blank" rel="noopener noreferrer" aria-label={`Ouvir ${album.title} no Spotify`}>
          <Image src={album.image} alt={`Capa do álbum ${album.title}, de Mr. Bow`} width={800} height={800} sizes="(max-width: 760px) 75vw, (max-width: 1200px) 45vw, 30vw" loading="lazy"/>
          <span className="album-index">{album.number}</span>
          <span className="album-play"><Play fill="currentColor" size={23}/></span>
        </a>
        <div className="album-card-info"><div><span>ÁLBUM / MR. BOW</span><h4>{album.title}</h4></div><a href={album.url} target="_blank" rel="noopener noreferrer">OUVIR NO SPOTIFY <ArrowUpRight size={18}/></a></div>
      </Reveal>)}
     </div>
     <Reveal className="music-bottom-strip"><span>EXPLORA A OBRA MUSICAL DE MR. BOW</span><a href="/discografia">VER TODOS OS ÁLBUNS <ArrowUpRight size={18}/></a></Reveal>
    </div>
   </section>

   <section className="awards-section" id="premios">
    <div className="awards-inner">
     <div className="awards-eyebrow"><span>PRÉMIOS & DISTINÇÕES</span><span>AWARDS & RECOGNITION</span></div>
     <Reveal className="awards-heading"><div><span className="awards-kicker">O RECONHECIMENTO DE UMA TRAJECTÓRIA</span><h2>UMA CARREIRA.<br/><em>UM LEGADO.</em></h2></div><p>Canções que conquistaram o público e distinções que marcaram diferentes momentos da carreira de Mr. Bow.</p></Reveal>
     <div className="awards-feature">
      <Reveal className="awards-stat"><strong>05<span>×</span></strong><p>Prémios de música popular<br/>no Ngoma Moçambique</p><small>2011 — 2016</small></Reveal>
      <div className="awards-timeline">
       {[
        {year:"2011",award:"NGOMA MOÇAMBIQUE",category:"Música Popular",song:"Nita ti Dlhaya"},
        {year:"2013",award:"NGOMA MOÇAMBIQUE",category:"Música Popular",song:"Male Ya Matchangana"},
        {year:"2014",award:"NGOMA MOÇAMBIQUE",category:"Música Popular",song:"Massnguitane"},
        {year:"2015",award:"NGOMA MOÇAMBIQUE",category:"Música Popular",song:"Number One"},
        {year:"2016",award:"NGOMA MOÇAMBIQUE",category:"Música Popular",song:"Nitafa na wena"},
       ].map((award,i)=><Reveal className="awards-row" key={award.year} delay={i*50}>
        <span className="awards-year">{award.year}</span>
        <div><small>{award.award}</small><strong>{award.category}</strong><span>{award.song}</span></div>
        <span className="awards-cross" aria-hidden="true">✳</span>
       </Reveal>)}
      </div>
     </div>
     <Reveal className="awards-additional"><span>MOZAMBIQUE MUSIC AWARDS / 2015</span><div><strong>Melhor Artista Masculino</strong><strong>Música Mais Popular</strong></div><a href="https://www.mmo.co.mz/veja-a-lista-dos-vencedores-do-mma-2015/" target="_blank" rel="noopener noreferrer">VER DISTINÇÕES <ArrowUpRight size={18}/></a></Reveal>
     <p className="awards-source">Fonte: Rádio Moçambique — vencedores oficiais do Ngoma; resultados dos Mozambique Music Awards 2015.</p>
    </div>
   </section>

   <section className="media-section" id="entrevistas" aria-labelledby="media-heading">
    <div className="media-section-inner">
     <div className="media-topline"><span>MR. BOW / NA IMPRENSA</span><span>CONVERSAS • TELEVISÃO • NOTÍCIAS</span></div>
     <Reveal className="media-heading">
      <div><span className="media-kicker">PARA ALÉM DA MÚSICA</span><h2 id="media-heading">ENTREVISTAS<br/><em>E CONVERSAS.</em></h2></div>
      <p>Entrevistas, conversas e momentos na comunicação social. Conhece as ideias, as experiências e o percurso de Mr. Bow através de podcasts, televisão e notícias.</p>
     </Reveal>
     <div className="media-feature-label"><span>ENTREVISTAS EM DESTAQUE</span><span>05 / YOUTUBE</span></div>
     <div className="media-featured-grid">
      {mediaAppearances.filter(appearance=>appearance.category==="entrevista").map((appearance,index)=>{
       const descriptions={
        pt:[
         "Uma conversa no Tu Pra Tu Podcast que aproxima o público do percurso artístico e da personalidade de Mr. Bow.",
         "Mr. Bow participa no MozPod, num formato de entrevista dedicado às conversas e às experiências dos convidados.",
         "Uma participação na Rise FM, da África do Sul, que leva a presença mediática de Mr. Bow além das fronteiras de Moçambique.",
         "Um encontro de Mr. Bow com o Makagui Cast, num espaço de conversa que permite conhecer outra dimensão do artista.",
         "Mr. Bow em entrevista ao TeleDiário da STV, num registo televisivo que integra o seu arquivo de aparições na comunicação social."
        ],
        en:[
         "A conversation on Tu Pra Tu Podcast, offering audiences another perspective on Mr. Bow’s artistic journey and personality.",
         "Mr. Bow joins MozPod for a guest interview in a format centred on conversation and personal experiences.",
         "An appearance on South Africa’s Rise FM, extending Mr. Bow’s media presence beyond Mozambique.",
         "Mr. Bow joins Makagui Cast for a conversation that offers another perspective on the artist.",
         "Mr. Bow’s interview on STV’s TeleDiário, part of the artist’s television and media archive."
        ],
        ts:[
         "Mburisano eka Tu Pra Tu Podcast lowu nyikaka vanhu ndlela yin'wana yo tiva riendzo ra vutshila ni vumunhu bya Mr. Bow.",
         "Mr. Bow u humelela eka MozPod, laha vaendzi va burisanaka hi mintokoto ya vona.",
         "Mr. Bow u humelela eka Rise FM eAfrika-Dzonga, leswi kombisaka ku tiveka ka yena ni le handle ka Mozambique.",
         "Mburisano wa Mr. Bow eka Makagui Cast lowu pfunaka vanhu ku tiva muyimbeleri hi ndlela yin'wana.",
         "Mburisano wa Mr. Bow eka TeleDiário ya STV, lowu nga xiphemu xa matimu ya yena eka thelevhixini."
        ]
       };
       const title=locale==="en"&&index===2?"Mr. Bow on Rise FM — South Africa":locale==="ts"&&index===2?"Mr. Bow eka Rise FM — Afrika-Dzonga":appearance.title;
       return <Reveal className={`media-featured-card ${index===0?"media-featured-lead":""}`} key={appearance.id} delay={Math.min(index*65,250)}>
        <a href={appearance.url} className="media-featured-link" target="_blank" rel="noopener noreferrer" aria-label={`Ver entrevista ${index+1} de Mr. Bow no YouTube`}>
         <div className="media-featured-image">
          <img src={`/api/video-thumbnail/${appearance.url.split("v=")[1]}`} loading="lazy" alt={`Capa original da entrevista ${appearance.title} no YouTube`}/>
          <span className="media-featured-play"><Play size={25} fill="currentColor" aria-hidden="true"/></span>
          <span className="media-featured-number">{String(index+1).padStart(2,"0")} / 05</span>
         </div>
         <div className="media-featured-info">
          <span>{appearance.outlet}</span>
          <h3>{title}</h3>
          <p className="media-featured-description">{descriptions[locale][index]}</p>
          <span className="media-featured-action">VER ENTREVISTA <ArrowUpRight size={17}/></span>
         </div>
        </a>
       </Reveal>;
      })}
     </div>
     <div className="media-endnote"><span>MR. BOW — PARA ALÉM DO PALCO.</span><span>ENTREVISTAS & MEDIA</span></div>
    </div>
   </section>

   <section className={`cinema-panel cinema-slider ${livePaused||!liveVisible?"is-paused":""}`} id="ao-vivo" ref={livePanelRef} aria-label="Concertos e celebrações com Mr. Bow" onMouseEnter={()=>setLivePaused(true)} onMouseLeave={()=>setLivePaused(false)} onFocusCapture={()=>setLivePaused(true)} onBlurCapture={()=>setLivePaused(false)} onTouchStart={e=>{liveTouchStart.current=e.touches[0]?.clientX??null;}} onTouchEnd={e=>handleSwipe(liveTouchStart,e.changedTouches[0]?.clientX??0,direction=>changeLiveSlide(liveSlide+direction))} onTouchCancel={()=>{liveTouchStart.current=null;}}>
    {liveSlides.map((slide,index)=><div key={slide.image} className={`cinema-slide-image ${index===liveSlide?"is-active":""}`} aria-hidden="true">
      {index===liveSlide && <Image
        src={slide.image}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        loading="lazy"
        style={{objectFit:"cover",objectPosition:slide.position}}
      />}
    </div>)}
    <div className="cinema-shade cinema-slide-shade" aria-hidden="true"/>
    <div key={liveSlide} className="cinema-content cinema-slide-content" aria-live="polite">
     <span className="cinema-mini">{liveSlides[liveSlide].eyebrow}</span>
     <h2>{liveSlides[liveSlide].headline}<br/><em>{liveSlides[liveSlide].accent}</em></h2>
     <p>{liveSlides[liveSlide].description}</p>
     <a className="circle-link" href={liveSlides[liveSlide].href}>{liveSlides[liveSlide].cta} <ArrowUpRight size={20}/></a>
    </div>
    <div className="cinema-slider-controls" aria-label="Controlos dos slides">
     <button type="button" className="cinema-slider-arrow" aria-label="Slide anterior" onClick={()=>changeLiveSlide(liveSlide-1)}><ChevronLeft size={20}/></button>
     {liveSlides.map((slide,index)=><button key={slide.image} type="button" className={`cinema-slider-dot ${index===liveSlide?"is-active":""}`} aria-label={`Mostrar slide ${index+1}: ${slide.headline}`} aria-pressed={index===liveSlide} onClick={()=>changeLiveSlide(index)}><span className="cinema-slider-track"><span className="cinema-slider-fill" style={{width:index===liveSlide?`${liveProgress}%`:"0%"}}/></span></button>)}
     <button type="button" className="cinema-slider-arrow" aria-label="Próximo slide" onClick={()=>changeLiveSlide(liveSlide+1)}><ChevronRight size={20}/></button>
    </div>
    <span className="cinema-corner">{String(liveSlide+1).padStart(2,"0")} / {String(liveSlides.length).padStart(2,"0")} — MB / LIVE</span>
   </section>



   <section className="booking section-shell booking-photo" id="booking">
    <div className="booking-photo-backdrop" aria-hidden="true"/>
    <div className="booking-content">
     <div className="section-index"><span>05 / BOOKINGS</span><span>LET'S MAKE IT HAPPEN</span></div>
     <Reveal>
      <span className="booking-label">O PRÓXIMO GRANDE MOMENTO COMEÇA AQUI.</span>
      <h2>FAÇAMOS<br/><em>HISTÓRIA</em><span> JUNTOS.</span></h2>
      <a className="booking-link booking-whatsapp" href={`https://wa.me/258843000002?text=${encodeURIComponent(bookingMessage)}`} target="_blank" rel="noopener noreferrer" aria-label="Solicitar contratação de Mr. Bow por WhatsApp">
       CONTRATAR VIA WHATSAPP <span><ArrowUpRight size={29}/></span>
      </a>
     </Reveal>
    </div>
   </section>

   <section className="brand-partnerships section-shell" id="parcerias" aria-labelledby="brand-partnerships-title" data-no-translate>
    <div className="brand-partnerships-inner">
     <div className="brand-partnerships-heading">
      <span className="brand-partnerships-kicker">{locale==="en"?"BEYOND MUSIC":locale==="ts"?"EHANDLE KA VUYIMBELERI":"PARA ALÉM DA MÚSICA"}</span>
      <h2 id="brand-partnerships-title">{locale==="en"?"BRANDS & PARTNERSHIPS":locale==="ts"?"MAVITO YA MABINDZU NI NTIRHISANO":"MARCAS E PARCERIAS"}<span>.</span></h2>
      <p>{locale==="en"?"Throughout his career, Mr. Bow has served as a brand ambassador for a range of companies, representing brands past and present through partnerships and campaigns.":locale==="ts"?"Eka riendzo ra yena ra vuyimbeleri, Mr. Bow u yimelerile naswona wa ha yimela mavito ya mabindzu yo hambana-hambana, hi ntirhisano ni matshalatshala yo ma tlakusa.":"Ao longo da sua carreira, Mr. Bow tem representado diversas marcas como embaixador, através de parcerias e campanhas que fazem parte do seu percurso, passado e presente."}</p>
     </div>
     <div className="brand-partnerships-carousel" data-paused={brandsPaused?"true":"false"}>
      <div className="brand-partnerships-window" onPointerUp={event=>{if(event.pointerType==="touch"&& !window.matchMedia("(prefers-reduced-motion: reduce)").matches)setBrandsPaused(v=>!v);}}>
       <div className="brand-partnerships-track">
        {[0,1].map(copy=><ul key={copy} className="brand-partnerships-row" aria-hidden={copy===1?true:undefined}>
         {[
          {name:"2M — Mac-Mahon",file:"2m.webp"},
          {name:"Vodacom",file:"vodacom.webp"},
          {name:"TMT",file:"tmt.webp"},
          {name:"Nostra",file:"nostra.webp"},
          {name:"Electricidade de Moçambique",file:"edm.webp"},
          {name:"Índico Seguros",file:"indico-seguros.webp"},
          {name:"ETM",file:"etm.webp"},
          {name:"betPawa",file:"betpawa.webp"},
          {name:"Cartrack",file:"cartrack.webp"}
         ].map(brand=><li key={brand.file} className="brand-partnerships-logo">
          <span className="brand-partnerships-fallback" aria-hidden="true">{brand.name}</span>
          <Image src={"/images/"+brand.file} alt={copy===0?brand.name:""} width={640} height={480} sizes="(max-width: 640px) 43vw, 220px" loading="eager" unoptimized onLoad={event=>event.currentTarget.classList.add("is-loaded")}/>
         </li>)}
        </ul>)}
       </div>
      </div>
      <div className="brand-partnerships-controls">
       <button type="button" className="brand-partnerships-toggle" onClick={()=>setBrandsPaused(v=>!v)} aria-label={brandsPaused?(locale==="en"?"Resume logo carousel":locale==="ts"?"Yisa mahlweni":"Retomar carrossel"):(locale==="en"?"Pause logo carousel":locale==="ts"?"Yimisa":"Pausar carrossel")}>
        {brandsPaused?<Play size={15} aria-hidden="true"/>:<Pause size={15} aria-hidden="true"/>}
        <span>{brandsPaused?(locale==="en"?"RESUME":locale==="ts"?"YISA MAHLWENI":"RETOMAR"):(locale==="en"?"PAUSE":locale==="ts"?"YIMISA":"PAUSAR")}</span>
       </button>
      </div>
     </div>
    </div>
    <style>{`
     .brand-partnerships.section-shell{background:#101012;color:var(--ivory);padding:clamp(64px,8vw,112px) 0;border-top:1px solid rgba(255,255,255,.14);overflow:hidden}
     .brand-partnerships-inner{max-width:1600px;margin:0 auto}
     .brand-partnerships-heading{text-align:center;margin:0 auto 38px;max-width:760px;padding:0 5vw}
     .brand-partnerships-kicker{display:block;font-size:10px;font-weight:700;letter-spacing:.22em;color:#d85068;margin-bottom:14px}
     .brand-partnerships-heading h2{font:800 clamp(40px,6vw,84px)/.95 var(--font-barlow-condensed),sans-serif;letter-spacing:-.035em;margin:0}
     .brand-partnerships-heading h2 span{color:#d85068}
     .brand-partnerships-heading p{font-size:clamp(15px,1.5vw,18px);line-height:1.65;color:#c9c5c3;margin:20px auto 0;max-width:640px}
     .brand-partnerships-carousel{--brand-gap:14px;--brand-width:clamp(170px,18vw,220px)}
     .brand-partnerships-window{overflow:hidden;mask-image:linear-gradient(to right,transparent,#000 5%,#000 95%,transparent)}
     .brand-partnerships-track{display:flex;width:max-content;animation:brandPartnershipsMarquee 38s linear infinite;will-change:transform}
     .brand-partnerships-row{display:flex;flex-shrink:0;gap:var(--brand-gap);padding:0 var(--brand-gap) 0 0;margin:0;list-style:none}
     .brand-partnerships-logo{flex:0 0 var(--brand-width);width:var(--brand-width);position:relative;background:#fff;display:grid;place-items:center;aspect-ratio:4/3;overflow:hidden;border-radius:6px}
     .brand-partnerships-fallback{padding:12px;text-align:center;color:#181818;font-weight:700;font-size:clamp(12px,1.4vw,17px)}
     .brand-partnerships-logo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;opacity:0;background:#fff}
     .brand-partnerships-logo img.is-loaded{opacity:1}
     @keyframes brandPartnershipsMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
     .brand-partnerships-carousel[data-paused="true"] .brand-partnerships-track{animation-play-state:paused}
     @media(hover:hover){.brand-partnerships-window:hover .brand-partnerships-track{animation-play-state:paused}}
     .brand-partnerships-controls{position:relative;height:0;display:flex;justify-content:center}
     .brand-partnerships-toggle{position:absolute;top:4px;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap;display:inline-flex;align-items:center;gap:8px;background:transparent;color:#c9c5c3;border:1px solid #666;padding:8px 13px;border-radius:3px;cursor:pointer;font-size:10px;font-weight:700;letter-spacing:.12em}
     .brand-partnerships-toggle:focus-visible{clip-path:none;width:auto;height:auto;z-index:2;outline:2px solid #d85068;outline-offset:4px}
     @media(max-width:640px){.brand-partnerships-carousel{--brand-gap:9px;--brand-width:clamp(135px,43vw,190px)}.brand-partnerships-heading{margin-bottom:25px}.brand-partnerships-track{animation-duration:32s}.brand-partnerships-window{mask-image:linear-gradient(to right,transparent,#000 3%,#000 97%,transparent)}}
     @media(prefers-reduced-motion:reduce){.brand-partnerships-track{animation:none;transform:none;will-change:auto}.brand-partnerships-row[aria-hidden="true"]{display:none}.brand-partnerships-window{overflow-x:auto;mask-image:none;padding-inline:5vw}.brand-partnerships-controls{display:none}}
    `}</style>
   </section>
  </main>
  <style>{` .footer .footer-networks{flex-wrap:wrap;align-items:center;gap:14px}.footer .footer-networks a{display:grid;place-items:center;min-width:44px;min-height:44px}.footer .footer-networks a:focus-visible{outline:2px solid #d85068;outline-offset:3px}.footer .footer-networks a svg{width:24px;height:24px}@media(max-width:760px){.footer .footer-upper{flex-wrap:wrap;gap:20px;padding-bottom:40px}.footer .footer-networks{gap:6px;max-width:100%}} `}</style>
  <footer className="footer"><div className="footer-upper"><a className="brand" href="#inicio">MR. <span>BOW</span><b>®</b></a><div className="footer-networks"><a href={musicLinks[0].href} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube/></a><a href="https://www.instagram.com/mrbowofficial/" target="_blank" rel="noopener noreferrer" aria-label="Instagram oficial de Mr. Bow"><Instagram/></a>
      <a href="https://www.facebook.com/Mrbowofficial" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h2.7l.4-3H14V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8a23 23 0 0 0-2.5-.1c-2.5 0-4.3 1.5-4.3 4.3v2H8v3h2.5v8H14z"/></svg></a>
      <a href="https://www.tiktok.com/@mrbowofficial" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2c.3 3.1 2 4.9 5 5.1v3.4c-1.8.2-3.4-.4-5-1.4v6.7a6.3 6.3 0 1 1-6.3-6.3c.5 0 1 .1 1.5.2v3.5a3 3 0 1 0 1.4 2.6V2h3.4z"/></svg></a>
      <a href="https://whatsapp.com/channel/0029Vb7DJybIiRol5nY5Og3Q" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Channel" title="Canal de WhatsApp"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.27-1.38A9.94 9.94 0 1 0 12.04 2zm0 18.2a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.32a8.24 8.24 0 1 1 6.98 3.87zm4.52-6.17c-.25-.13-1.47-.72-1.7-.8-.23-.08-.4-.13-.56.12-.17.25-.65.8-.79.96-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.48-1.39-1.73-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.09-.16.05-.31-.02-.44-.06-.12-.56-1.34-.77-1.83-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.09s.9 2.42 1.02 2.58c.13.17 1.77 2.71 4.29 3.8.6.26 1.06.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.19.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.3z"/></svg></a></div></div><div className="footer-lower"><span>© {new Date().getFullYear()} MR. BOW. TODOS OS DIREITOS RESERVADOS.</span><span>MADE IN MOZAMBIQUE. FELT EVERYWHERE.</span><nav className="footer-legal-nav" aria-label="Páginas do artista e informações legais"><a href="/historia">HISTÓRIA</a><a href="/discografia">DISCOGRAFIA</a><a href="/discografia#videoclipes">VÍDEOS</a><a href="/espectaculos">ESPECTÁCULOS</a><a href="/privacidade">PRIVACIDADE</a><a href="/cookies">COOKIES</a><a href="/termos">TERMOS</a><button type="button" onClick={()=>window.dispatchEvent(new Event("mrbow:open-cookie-settings"))}>PREFERÊNCIAS DE COOKIES</button></nav><a href="#inicio">VOLTAR AO TOPO ↑</a></div></footer>
 </>;
}
