/**
 * The `/music` track list: twenty full-length songs and instrumentals aimed at
 * the genres that top the charts in 2026, each with the exact prompt (and, for
 * the sung ones, the exact lyrics) that produced it.
 *
 * This replaces the first catalogue, thirty-six twenty-second clips from the
 * two smallest music models. Those answered "can a local model hold a genre
 * for a loop's length?"; this one asks what a listener actually cares about:
 * does it hold up as a song, verse to chorus to bridge to outro?
 *
 * Genre picks follow where listening is: pop, hip-hop, country, R&B and soul,
 * the fastest-growing scenes in Spotify's 2026 Loud & Clear royalties report
 * (Brazilian funk, K-pop, Latin trap, reggaeton), plus Afrobeats, dance and
 * the instrumental scenes people stream to study, drive and train to.
 *
 * Every track is ACE-Step 1.5 XL SFT, the non-distilled XL: 50 sampling steps
 * with real guidance, one pass per song, three to three and a half minutes for
 * the songs and two and a half for the instrumentals. Passes that long need
 * more graphics memory than the 16 GB desktop card had free, so they ran on a
 * rented RTX 4090 (RunPod serverless) from the same open GGUF weights; `host`
 * says so on each entry and the track page shows it. All sixty takes cost
 * about a dollar of GPU time.
 *
 * Every track was rendered three times and one take kept. The keep is scored,
 * not guessed: `scripts/gen-music-catalog.ts` transcribes each sung take with
 * the local Qwen3-ASR model and compares it word for word with the lyrics
 * below, checks every take for dropouts, and masters the winner to a streaming
 * level (about -11 LUFS integrated, -1 dBTP). The kept take's seed is on its
 * entry, so any track can be rendered again exactly. That script imports this
 * file directly, so there is no second prompt list to drift out of sync.
 *
 * Covers live in `site/public/music/covers/`, generated (Google's Nano Banana
 * via the Antigravity CLI or Meshy, prompts in `scripts/gen-music-covers.json`)
 * in the site's dusk style: one quiet subject, charcoal and slate, one amber
 * light.
 */

import type { MusicTrack } from "./types";

const XL_SFT = "audiocpp-ace-step-xl-sft" as const;

export const MUSIC_TRACKS: MusicTrack[] = [
  /* ---------------------------------------------------------------- */
  /* Sung.                                                              */
  /* ---------------------------------------------------------------- */
  {
    slug: "glow-in-the-dark",
    title: "Glow in the Dark",
    genre: "Dance-pop",
    scene: "Dance-pop",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 488723118,
    cover: "/music/covers/glow-in-the-dark.webp",
    prompt:
      "modern dance-pop, glossy radio production, punchy four-on-the-floor kick, plucky synth chords, deep sidechained bass, bright female lead vocal, stacked harmonies in the chorus, euphoric major key, 118 BPM",
    lyrics: `[intro]

[verse]
City lights are falling like rain on my skin
Every door is open, baby, let me in
I've been holding back for way too long
Now the night is moving and it's moving strong

[pre-chorus]
Turn it up, turn it up
Feel it coming on

[chorus]
We're glowing in the dark tonight
Hands up, we're burning so bright
Don't let the music stop
We're glowing, glowing in the dark

[verse]
Neon on your lips and gold dust in the air
Every song's a secret only we can share
Strangers in the corner turning into friends
Tell me that this feeling never has to end

[pre-chorus]
Turn it up, turn it up
Feel it coming on

[chorus]
We're glowing in the dark tonight
Hands up, we're burning so bright
Don't let the music stop
We're glowing, glowing in the dark

[bridge]
If the morning comes, let it find us here
Every heartbeat loud and every sky so clear
Hold me closer, we don't need the light
We're the fire in the dark tonight

[chorus]
We're glowing in the dark tonight
Hands up, we're burning so bright
Don't let the music stop
We're glowing, glowing in the dark

[outro]
Glowing, glowing in the dark`,
    why: "A pre-chorus of four words is the cheapest lift in pop: it tells the model a change is coming, so the chorus lands as an arrival instead of a continuation.",
  },
  {
    slug: "tailgate-prayer",
    title: "Tailgate Prayer",
    genre: "Country",
    scene: "Modern country",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 443473,
    cover: "/music/covers/tailgate-prayer.webp",
    prompt:
      "modern country, gritty female lead vocal with a Southern twang, driving acoustic guitar strum, twangy electric guitar, pedal steel swells, banjo roll, big stomping drums and handclaps, anthemic chorus, major key, 96 BPM",
    lyrics: `[intro]

[verse]
Mama said that dirt roads lead to trouble
Daddy said that trouble leads to love
I found both down by the county line
Under a sky I couldn't get enough of

[pre-chorus]
Radio low and the crickets high
Your hand in mine and the fireflies

[chorus]
So I'm saying a tailgate prayer tonight
Let this summer never say goodbye
Keep the headlights burning till the morning
Lord, just let me hold him one more time

[verse]
Tin roof rattling with a thunderstorm
Boots kicked off and your jacket keeping warm
We don't need a church or a steeple bell
This old Ford's got stories it won't ever tell

[pre-chorus]
Radio low and the crickets high
Your hand in mine and the fireflies

[chorus]
So I'm saying a tailgate prayer tonight
Let this summer never say goodbye
Keep the headlights burning till the morning
Lord, just let me hold him one more time

[bridge]
And if the years roll on and the town moves on
I'll still hear the crickets and our summer song
Lord, I'm not asking for the moon above
Just one more night of this small-town love

[chorus]
So I'm saying a tailgate prayer tonight
Let this summer never say goodbye
Keep the headlights burning till the morning
Lord, just let me hold him one more time

[outro]
Just a tailgate prayer tonight`,
    why: "Country lives in its specifics, and so does the prompt: pedal steel, banjo roll and a stomp-and-clap kit are the three sounds that separate the 2026 country chart from generic acoustic pop.",
  },
  {
    slug: "no-ceiling",
    title: "No Ceiling",
    genre: "Melodic trap",
    scene: "Hip-hop",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 1016257942,
    cover: "/music/covers/no-ceiling.webp",
    prompt:
      "melodic trap, dark atmospheric piano loop, hard-hitting 808 bass slides, rapid hi-hat rolls, crisp snare, autotuned male rap vocal with a melodic sung hook, moody minor key, 142 BPM half-time",
    lyrics: `[intro]

[intro]
Yeah, yeah

[chorus]
No ceiling, I'm floating, I'm gone
Late nights turned to diamonds by the dawn
They said I'd never make it, now they calling on my phone
No ceiling, no ceiling, I'm gone

[verse]
Came up with the cold wind, pockets on empty
Now the city lights look like they finally meant me
Mama used to pray when the rent was overdue
Now I pay it forward every time the sky turns blue
Every scar a lesson, every loss a stepping stone
I was building castles when they left me on my own

[chorus]
No ceiling, I'm floating, I'm gone
Late nights turned to diamonds by the dawn
They said I'd never make it, now they calling on my phone
No ceiling, no ceiling, I'm gone

[verse]
Pull up quiet, let the numbers do the talking
Every road I'm on, I paved it while I was walking
Never trusted luck, I put the work in through the night
Now the moon is jealous of the way I shine so bright

[chorus]
No ceiling, I'm floating, I'm gone
Late nights turned to diamonds by the dawn
They said I'd never make it, now they calling on my phone
No ceiling, no ceiling, I'm gone

[bridge]
Look up, look up, there's nothing in the way
Every night I prayed for is a brand new day

[chorus]
No ceiling, I'm floating, I'm gone
Late nights turned to diamonds by the dawn
They said I'd never make it, now they calling on my phone
No ceiling, no ceiling, I'm gone

[outro]
No ceiling, no ceiling, I'm gone`,
    why: "'142 BPM half-time' is how trap is actually counted: the hi-hats run at the fast tempo while the snare sits on the slow one, and naming both gets the bounce right.",
  },
  {
    slug: "slow-burn",
    title: "Slow Burn",
    genre: "R&B",
    scene: "R&B",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 1274552017,
    cover: "/music/covers/slow-burn.webp",
    prompt:
      "contemporary R&B slow jam, warm Rhodes electric piano chords, deep round bass, crisp laid-back drum groove with finger snaps, silky male falsetto lead vocal, lush layered background harmonies, sensual minor key, 88 BPM",
    lyrics: `[intro]

[verse]
Candle on the table and the rain against the glass
You don't have to hurry, baby, let the moment last
Every word you whisper got me floating off the floor
Tell me what you want and I'll be giving you some more

[pre-chorus]
Ooh, take your time
Ooh, you're on my mind

[chorus]
It's a slow burn, baby, nice and slow
Let the fire rise and never let it go
Every touch is sweeter than the last
It's a slow burn, we don't need to rush

[verse]
Midnight in the kitchen and you're dancing in my shirt
Every little secret only makes me want you worse
Love you like a record playing over in my head
Every single lyric is a promise that you said

[pre-chorus]
Ooh, take your time
Ooh, you're on my mind

[chorus]
It's a slow burn, baby, nice and slow
Let the fire rise and never let it go
Every touch is sweeter than the last
It's a slow burn, we don't need to rush

[bridge]
No clock on the wall, no place we gotta be
Just the rain and the record, just you and me

[chorus]
It's a slow burn, baby, nice and slow
Let the fire rise and never let it go
Every touch is sweeter than the last
It's a slow burn, we don't need to rush

[outro]
Slow burn, slow burn`,
    why: "'Falsetto' and 'layered background harmonies' are two separate asks on purpose: one sets the lead's register, the other gives the chorus the stacked-vocal width the genre is built on.",
  },
  {
    slug: "sunday-coat",
    title: "Sunday Coat",
    genre: "Retro soul",
    scene: "Soul pop",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 370366477,
    cover: "/music/covers/sunday-coat.webp",
    prompt:
      "retro soul pop, live band, warm upright piano, tight drums with brushed snare, walking bass, muted trumpet and saxophone horn section, rich expressive female lead vocal, feel-good major key, 104 BPM",
    lyrics: `[intro]

[verse]
I put on my Sunday coat on a Wednesday afternoon
Walked down to the corner humming some old tune
Didn't need a reason, didn't need a plan
Just the sun on my shoulder and the beat of a band

[pre-chorus]
And oh, the world can wait
Oh, I'm feeling great

[chorus]
'Cause I don't need nobody's say-so
To dance down the avenue
Life's too short to wait for Sunday
So I wear my Sunday coat for you

[verse]
A saxophone is playing from a window up above
Every passing stranger looks like someone I could love
Grandma always told me that the good days don't arrive
You gotta dress up for them, keep the joy alive

[pre-chorus]
And oh, the world can wait
Oh, I'm feeling great

[chorus]
'Cause I don't need nobody's say-so
To dance down the avenue
Life's too short to wait for Sunday
So I wear my Sunday coat for you

[bridge]
So spin me round, the music's playing loud
I'm the brightest thing in this whole crowd

[chorus]
'Cause I don't need nobody's say-so
To dance down the avenue
Life's too short to wait for Sunday
So I wear my Sunday coat for you

[outro]
My Sunday coat, my Sunday coat`,
    why: "'Live band' does more than any list of instruments: it pulls the whole render toward room sound and human timing, the thing that makes retro soul feel retro.",
  },
  {
    slug: "hold-the-light",
    title: "Hold the Light",
    genre: "Pop ballad",
    scene: "Pop ballad",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 425534714,
    cover: "/music/covers/hold-the-light.webp",
    prompt:
      "anthemic pop ballad, intimate solo piano opening, emotional raspy male lead vocal, building to big drums, swelling strings and a gospel choir in the final chorus, heartfelt major key, 76 BPM",
    lyrics: `[intro]

[verse]
I've been running from the quiet in my head
Leaving all the words I should have said
You found me on the floor at 3 a.m.
And you pulled me back to life again

[pre-chorus]
And when the dark comes crashing in
You don't let me break

[chorus]
You hold the light when I can't see
You carry every part of me
When the whole world turns to night
You hold the light, you hold the light

[verse]
I don't need the stars or the sun above
I just need the shelter of your love
Every broken road was leading here
To your arms, where I lose all my fear

[pre-chorus]
And when the dark comes crashing in
You don't let me break

[chorus]
You hold the light when I can't see
You carry every part of me
When the whole world turns to night
You hold the light, you hold the light

[bridge]
And if I fall again, I know you'll be there
Like a candle burning in the cold night air

[chorus]
You hold the light when I can't see
You carry every part of me
When the whole world turns to night
You hold the light, you hold the light

[outro]
You hold the light`,
    why: "The prompt describes an arc, not a sound: solo piano at the start and a choir at the end. A ballad that stays at one level for three minutes is the most common way generated ballads fail.",
  },
  {
    slug: "kitchen-floor",
    title: "Kitchen Floor",
    genre: "Indie folk",
    scene: "Indie folk",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    durationS: 210,
    seed: 488615164,
    cover: "/music/covers/kitchen-floor.webp",
    prompt:
      "indie folk, fingerpicked acoustic guitar, soft brushed drums, warm upright bass, gentle banjo and violin, intimate breathy female lead vocal with a close male harmony, nostalgic bittersweet major key, 92 BPM",
    lyrics: `[intro]

[verse]
We used to dance on the kitchen floor
Barefoot on the tiles by the open door
Coffee going cold, we were young and poor
And I'd give it all to go back once more

[chorus]
Oh, the kitchen floor
Where we learned what love was for
All the years go rolling on
But I still hear that song

[verse]
Now there's boxes stacked where the table stood
And I tell myself that the change is good
But the light still falls in the same old way
Like you're right here at the end of the day

[chorus]
Oh, the kitchen floor
Where we learned what love was for
All the years go rolling on
But I still hear that song

[bridge]
Hold me like we're twenty-two
Spin me round the way you used to do

[chorus]
Oh, the kitchen floor
Where we learned what love was for
All the years go rolling on
But I still hear that song

[outro]
On the kitchen floor`,
    why: "'Close male harmony' under a breathy lead is the indie-folk signature, and naming it is the only way to get two voices from a model with no per-voice controls.",
  },
  {
    slug: "midnight-telephone",
    title: "Midnight Telephone",
    genre: "Synth-pop",
    scene: "80s revival",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 237839772,
    cover: "/music/covers/midnight-telephone.webp",
    prompt:
      "1980s synth-pop revival, driving drum machine with a gated reverb snare, pulsing arpeggiated bass synth, shimmering analog pads, catchy synth lead hook, emotional male lead vocal, nostalgic night-drive mood, 116 BPM",
    lyrics: `[intro]

[verse]
Static on the line at a quarter to two
Every ring is ringing like I'm missing you
Streetlights in the window paint the room in blue
I keep dialing numbers that I never knew

[pre-chorus]
Pick up, pick up
Tell me that you're there

[chorus]
Midnight telephone, calling out your name
Midnight telephone, burning like a flame
All across the city, I'm still on the line
Midnight telephone, will you still be mine

[verse]
Neon on the highway and the radio's low
Every song reminds me of the way you'd go
I would cross the ocean just to hear you say
That you never really wanted to get away

[pre-chorus]
Pick up, pick up
Tell me that you're there

[chorus]
Midnight telephone, calling out your name
Midnight telephone, burning like a flame
All across the city, I'm still on the line
Midnight telephone, will you still be mine

[bridge]
Ring, ring, in the middle of the night
Every number fades into the neon light

[chorus]
Midnight telephone, calling out your name
Midnight telephone, burning like a flame
All across the city, I'm still on the line
Midnight telephone, will you still be mine

[outro]
Midnight telephone`,
    why: "The gated reverb snare is the single production choice that dates a record to 1984. Name it and the rest of the decade follows.",
  },
  {
    slug: "night-bus-home",
    title: "Night Bus Home",
    genre: "UK garage",
    scene: "UK garage",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 1194644638,
    cover: "/music/covers/night-bus-home.webp",
    prompt:
      "UK garage, shuffling 2-step drum groove with swung hi-hats, warm sub bass wobbles, chopped vocal stabs, lush organ chords, soulful female lead vocal, late-night London mood, 132 BPM",
    lyrics: `[intro]

[verse]
Lights go up at the end of the night
Shoes in my hand and the city's still bright
You said you'd text me, I'm checking my phone
Riding the top deck, the night bus home

[pre-chorus]
Every streetlight flickers your name
I'd do it all again

[chorus]
On the night bus home, on the night bus home
Thinking about you, never alone
Window fogged up, I'm writing your name
On the night bus home, it's never the same

[verse]
Chips on the corner and rain on the glass
Every good moment goes by too fast
Head on the window, the bass in my bones
I'm dancing in silence the whole way home

[pre-chorus]
Every streetlight flickers your name
I'd do it all again

[chorus]
On the night bus home, on the night bus home
Thinking about you, never alone
Window fogged up, I'm writing your name
On the night bus home, it's never the same

[bridge]
Rain on the window, music in my head
Replaying every word you said

[chorus]
On the night bus home, on the night bus home
Thinking about you, never alone
Window fogged up, I'm writing your name
On the night bus home, it's never the same

[outro]
Night bus home`,
    why: "'2-step' with 'swung hi-hats' is the whole genre in two words: the kick skips the second and fourth beats, and without naming it the model plays straight house.",
  },
  {
    slug: "burn-the-yearbook",
    title: "Burn the Yearbook",
    genre: "Pop-punk",
    scene: "Pop-punk",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    durationS: 210,
    seed: 262804702,
    cover: "/music/covers/burn-the-yearbook.webp",
    prompt:
      "pop-punk anthem, fast palm-muted power chord guitars, driving punk drum beat with crashing cymbals, melodic bass, energetic snotty male lead vocal with gang vocal shouts in the chorus, rebellious major key, 168 BPM",
    lyrics: `[intro]

[verse]
Seventeen and stuck in the back of the class
Teacher said I'd never amount to much
Spent every summer in a parking lot
Dreaming of a stage that I never got

[pre-chorus]
So hey, hey
This one's for the kids who never fit in

[chorus]
Burn the yearbook, light it up tonight
We were never gonna fit inside the lines
Turn it louder, scream it to the sky
We're the misfits and we're still alive

[verse]
Now the cool kids work at their daddy's firm
And the losers took the stage, and the tables turned
We got scars and stories and a broken van
And a thousand voices singing where we stand

[pre-chorus]
So hey, hey
This one's for the kids who never fit in

[chorus]
Burn the yearbook, light it up tonight
We were never gonna fit inside the lines
Turn it louder, scream it to the sky
We're the misfits and we're still alive

[bridge]
Whoa-oh, whoa-oh
They never knew our names
Whoa-oh, whoa-oh
Now they're singing them the same

[chorus]
Burn the yearbook, light it up tonight
We were never gonna fit inside the lines
Turn it louder, scream it to the sky
We're the misfits and we're still alive

[outro]
We're still alive`,
    why: "'Palm-muted' verses against open chorus chords are the genre's quiet-loud engine, and 'gang vocal shouts' gets the crowd-on-the-chorus sound without a second singer.",
  },
  {
    slug: "starfire",
    title: "Starfire",
    genre: "K-pop",
    scene: "K-pop",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 180,
    seed: 793293960,
    cover: "/music/covers/starfire.webp",
    prompt:
      "K-pop girl group anthem, explosive EDM-pop production, punchy trap drums switching to a four-on-the-floor drop, bright synth brass hits, confident powerful female group vocals in Korean and English, soaring high-note chorus, major key, 128 BPM",
    lyrics: `[intro]

[verse]
Look at me now, 눈부신 이 밤
멈출 수 없어, we never back down
세상이 다 우릴 보고 있어
Turn the lights on, 이제 시작이야

[pre-chorus]
Higher, higher, 더 높이
불꽃처럼 타올라

[chorus]
Starfire, 하늘 위로
We burn so bright, we own the night
Starfire, 빛나는 우리
Oh-oh-oh, starfire

[verse]
하나 둘 셋, we coming through
꿈꾸던 무대 위, now it's true
누가 뭐래도 we do what we do
Gold on the crown, 빛나는 너와 나

[pre-chorus]
Higher, higher, 더 높이
불꽃처럼 타올라

[chorus]
Starfire, 하늘 위로
We burn so bright, we own the night
Starfire, 빛나는 우리
Oh-oh-oh, starfire

[bridge]
눈을 감아 봐
우린 하나야
Never gonna fade away

[chorus]
Starfire, 하늘 위로
We burn so bright, we own the night
Starfire, 빛나는 우리
Oh-oh-oh, starfire

[outro]
Starfire, starfire`,
    why: "K-pop switches language inside a line, and the lyrics do too; saying 'in Korean and English' in the prompt stops the model from flattening the English into Korean phonetics.",
  },
  {
    slug: "hasta-que-salga-el-sol",
    title: "Hasta Que Salga el Sol",
    genre: "Reggaeton",
    scene: "Reggaeton",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 180,
    seed: 1249806385,
    cover: "/music/covers/hasta-que-salga-el-sol.webp",
    prompt:
      "reggaeton, classic dembow drum pattern, deep 808 bass, dark plucked synth melody, smooth male lead vocal in Spanish, sensual nightclub energy, minor key, 94 BPM",
    lyrics: `[intro]

[verse]
Tú llegaste a la disco con ese vestido rojo
Todo el mundo te mira, pero yo no quito el ojo
La noche está caliente y el DJ no para
Dime si te quedas, que nadie nos separa

[pre-chorus]
Acércate, acércate
Que esta noche es pa' los dos

[chorus]
Y bailamos hasta que salga el sol
Pegadito, sintiendo el calor
Que la luna sea testigo de este amor
Bailamos hasta que salga el sol

[verse]
Tu cintura se mueve como olas en el mar
Me tienes hipnotizado, no me puedo controlar
Un trago más, una canción, que esto apenas empieza
Contigo yo me pierdo, se me sube a la cabeza

[pre-chorus]
Acércate, acércate
Que esta noche es pa' los dos

[chorus]
Y bailamos hasta que salga el sol
Pegadito, sintiendo el calor
Que la luna sea testigo de este amor
Bailamos hasta que salga el sol

[bridge]
Y si mañana no te vuelvo a ver
Que esta noche nunca deje de arder

[chorus]
Y bailamos hasta que salga el sol
Pegadito, sintiendo el calor
Que la luna sea testigo de este amor
Bailamos hasta que salga el sol

[outro]
Hasta que salga el sol`,
    why: "'Dembow' is the rhythm, not a mood: the boom-ch-boom-chick pattern is the genre, and naming it is what makes this reggaeton rather than Latin-flavoured pop.",
  },
  {
    slug: "desde-abajo",
    title: "Desde Abajo",
    genre: "Corridos tumbados",
    scene: "Música mexicana",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 180,
    seed: 1643623816,
    cover: "/music/covers/desde-abajo.webp",
    prompt:
      "corridos tumbados, Mexican regional music, fast fingerpicked requinto guitar lead, strummed twelve-string acoustic guitar, deep tuba bass line, raspy young male lead vocal in Spanish, melancholic swagger, minor key, 75 BPM",
    lyrics: `[intro]

[verse]
Vengo desde abajo, nadie me regaló nada
Con una guitarra vieja y la bolsa bien quebrada
Mi madre rezaba siempre que saliera adelante
Hoy le compré una casa, ya no hay nada que le falte

[chorus]
Desde abajo, compa, desde abajo
Lo que tengo me costó sudor y trabajo
No se me olvida el barrio ni la gente que me quiere
El que viene desde abajo nunca se rinde ni muere

[verse]
Las noches eran largas y los sueños muy pesados
Me dijeron que no, que yo estaba equivocado
Hoy suena mi corrido en la troca y en los bares
Y los que se reían me saludan por los lugares

[chorus]
Desde abajo, compa, desde abajo
Lo que tengo me costó sudor y trabajo
No se me olvida el barrio ni la gente que me quiere
El que viene desde abajo nunca se rinde ni muere

[outro]
Desde abajo, pa' arriba, compa`,
    why: "Requinto, twelve-string and tuba: the three-instrument line-up of corridos tumbados, named exactly, so the model reaches for the regional sound instead of a flamenco or folk guitar.",
  },
  {
    slug: "baile-ate-de-manha",
    title: "Baile Até de Manhã",
    genre: "Brazilian funk",
    scene: "Funk brasileiro",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 180,
    seed: 1552354374,
    cover: "/music/covers/baile-ate-de-manha.webp",
    prompt:
      "Brazilian funk, baile funk, booming tamborzão drum pattern, heavy distorted 808 bass, chopped vocal samples, energetic male MC vocal in Portuguese with a chanted party hook, 130 BPM",
    lyrics: `[intro]

[verse]
Sexta-feira à noite, a cidade tá acesa
O grave tá batendo, alegria com certeza
Vem pro meio da roda, deixa o corpo balançar
Hoje ninguém dorme, ninguém vai parar

[chorus]
É baile até de manhã, até de manhã
Joga a mão pro alto, vem dançar
É baile até de manhã, até de manhã
O sol vai nascer e a gente vai ficar

[verse]
DJ solta o tambor que o salão vai estremecer
Do morro até a praia todo mundo quer descer
Copo na mão, sorriso no rosto
Esse é o som do Brasil, esse é o nosso gosto

[chorus]
É baile até de manhã, até de manhã
Joga a mão pro alto, vem dançar
É baile até de manhã, até de manhã
O sol vai nascer e a gente vai ficar

[outro]
Até de manhã`,
    why: "'Tamborzão' is the drum pattern every baile funk track is built on. The fastest-growing genre in Spotify's 2026 royalty report deserves its real name in the prompt.",
  },
  {
    slug: "steady-wine",
    title: "Steady Wine",
    genre: "Afrobeats",
    scene: "Afrobeats",
    model: XL_SFT,
    host: "cloud",
    collection: "vocal",
    trending: true,
    durationS: 210,
    seed: 1229505870,
    cover: "/music/covers/steady-wine.webp",
    prompt:
      "Afrobeats, bouncy syncopated percussion with shakers and talking drum, warm log drum bass, highlife guitar riff, smooth male lead vocal in English with Nigerian pidgin phrases, sunny romantic mood, 104 BPM",
    lyrics: `[intro]

[verse]
Baby girl, you shine like the Lagos sun
Anytime you whine, you know say you the one
Money no be problem, I go give you all my time
Come closer to me, make I hold you, make you mine

[pre-chorus]
Omo, you sweet like honey
No be lie, no be lie

[chorus]
Steady wine, steady wine
Move your body slow, take your time
Steady wine, steady wine
Under the moonlight, you go be mine

[verse]
Make we dance till the morning, till the DJ go home
Anywhere you dey, baby, you no go dey alone
Your love dey sweet pass sugarcane
I go hold you through the sunshine and the rain

[pre-chorus]
Omo, you sweet like honey
No be lie, no be lie

[chorus]
Steady wine, steady wine
Move your body slow, take your time
Steady wine, steady wine
Under the moonlight, you go be mine

[bridge]
Gently, gently, baby, no rush
Feel the rhythm, feel the touch

[chorus]
Steady wine, steady wine
Move your body slow, take your time
Steady wine, steady wine
Under the moonlight, you go be mine

[outro]
Steady wine`,
    why: "The highlife guitar riff is what ties modern Afrobeats to its Ghanaian and Nigerian roots; without it the same drums drift toward generic dancehall.",
  },

  /* ---------------------------------------------------------------- */
  /* Instrumental.                                                     */
  /* ---------------------------------------------------------------- */
  {
    slug: "midnight-drift",
    title: "Midnight Drift",
    genre: "Drift phonk",
    scene: "Phonk",
    model: XL_SFT,
    host: "cloud",
    collection: "instrumental",
    trending: true,
    durationS: 150,
    seed: 453219361,
    cover: "/music/covers/midnight-drift.webp",
    prompt:
      "drift phonk instrumental, aggressive distorted cowbell melody, heavily saturated 808 bass, fast trap hi-hats, chopped Memphis-style vocal chops, dark menacing night-drive energy, minor key, 135 BPM",
    why: "The cowbell is the lead instrument in drift phonk, not percussion, so the prompt gives it a melody. Called percussion, it gets buried under the 808.",
  },
  {
    slug: "rain-on-glass",
    title: "Rain on Glass",
    genre: "Liquid drum & bass",
    scene: "Drum & bass",
    model: XL_SFT,
    host: "cloud",
    collection: "instrumental",
    trending: true,
    durationS: 150,
    seed: 1161913066,
    cover: "/music/covers/rain-on-glass.webp",
    prompt:
      "liquid drum and bass instrumental, fast rolling breakbeat drums, deep warm reese sub bass, lush jazzy Rhodes chords, airy pads, soft wordless vocal atmospheres, uplifting and emotional, 174 BPM",
    why: "174 BPM is the tempo drum and bass is built around, and 'liquid' with 'jazzy Rhodes' pulls it toward the soulful end of the scene instead of the aggressive one.",
  },
  {
    slug: "study-window",
    title: "Study Window",
    genre: "Lo-fi hip hop",
    scene: "Lo-fi",
    model: XL_SFT,
    host: "cloud",
    collection: "instrumental",
    durationS: 150,
    seed: 1174880683,
    cover: "/music/covers/study-window.webp",
    prompt:
      "lo-fi hip hop instrumental beat, dusty vinyl crackle, mellow jazzy piano chords, warm muted bass, lazy swung boom bap drums, soft rain in the background, cozy late-night study mood, 80 BPM",
    why: "'Lazy swung' is the feel that makes lo-fi relax rather than tick. Quantised boom bap at 80 BPM is just a slow hip-hop beat.",
  },
  {
    slug: "titan-rising",
    title: "Titan Rising",
    genre: "Cinematic trailer",
    scene: "Epic orchestral",
    model: XL_SFT,
    host: "cloud",
    collection: "instrumental",
    durationS: 150,
    seed: 409548691,
    cover: "/music/covers/titan-rising.webp",
    prompt:
      "epic cinematic trailer music, huge orchestral hybrid, pounding taiko drums and deep brass braams, soaring string ostinato, heroic French horn melody, wordless choir, massive build to a climax, minor key, 120 BPM",
    why: "A trailer cue is one long build, and 'massive build to a climax' gives the two and a half minutes a shape. The braams and taiko are what make it a trailer rather than a film score.",
  },
  {
    slug: "soweto-sundown",
    title: "Soweto Sundown",
    genre: "Amapiano",
    scene: "Amapiano",
    model: XL_SFT,
    host: "cloud",
    collection: "instrumental",
    trending: true,
    durationS: 150,
    seed: 270046185,
    cover: "/music/covers/soweto-sundown.webp",
    prompt:
      "amapiano instrumental, deep rolling log drum bass, shuffling shakers and soft kicks, jazzy piano chords, airy saxophone melody, warm sunset groove, 113 BPM",
    why: "The log drum is amapiano's bass and its signature at once; put it first in the prompt and the model treats it as the lead, which is where the genre puts it.",
  },
];

/** The track the hero plays. Kept as a slug lookup so reordering the array
 *  above cannot silently change what the top of the page is about. */
export const FEATURED_SLUG = "glow-in-the-dark";

/** The tracks in the cover row, in display order. Hand-picked for genre spread
 *  rather than sliced off the top of the array. */
export const RECOMMENDED_SLUGS = [
  "glow-in-the-dark",
  "tailgate-prayer",
  "hasta-que-salga-el-sol",
  "no-ceiling",
  "starfire",
  "sunday-coat",
  "midnight-drift",
  "steady-wine",
  "hold-the-light",
  "rain-on-glass",
];

/** The "Popular now" section, in display order: the scenes listeners are
 *  streaming most, with the two models trading places down the list. */
export const TRENDING_SLUGS = [
  "glow-in-the-dark",
  "hasta-que-salga-el-sol",
  "tailgate-prayer",
  "baile-ate-de-manha",
  "no-ceiling",
  "starfire",
  "slow-burn",
  "desde-abajo",
  "steady-wine",
  "midnight-drift",
  "sunday-coat",
  "soweto-sundown",
  "night-bus-home",
  "rain-on-glass",
  "midnight-telephone",
  "hold-the-light",
];

export function trackBySlug(slug: string): MusicTrack | undefined {
  return MUSIC_TRACKS.find((t) => t.slug === slug);
}

export function tracksIn(collection: MusicTrack["collection"]): MusicTrack[] {
  return MUSIC_TRACKS.filter((t) => t.collection === collection);
}

/** The trending tracks in `TRENDING_SLUGS` order. Driven by the slug list
 *  rather than by array order so the section's order survives someone
 *  appending a track to `MUSIC_TRACKS`. A slug in the list with no matching
 *  track is dropped rather than thrown on: this is a landing page, and one
 *  stale slug should not blank the section. */
export function trendingTracks(): MusicTrack[] {
  return TRENDING_SLUGS.map(trackBySlug).filter((t): t is MusicTrack => t !== undefined);
}
