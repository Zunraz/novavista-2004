/* ============================================================
   NovaVista 2004 — Recursos gráficos por archivo
   Fondos, fotos y modelos 3D de MontaPC. En desarrollo y en la
   web se cargan por URL; el build sin conexión
   (dist/novavista-offline.html) los incrusta como URL data:.
   Las rutas son relativas a index.html. Las renders de MontaPC
   las generan tools/blender/montapc.py y aero_gpu.py.
   ============================================================ */
import { NS } from './ns.js';
import { Assets } from './assets.js';

Assets.walls = {
  foto1: {
    name: 'Colinas al atardecer',
    src: 'art/wallpapers/foto1.webp'
  },
  foto2: {
    name: 'Desierto dorado',
    src: 'art/wallpapers/foto2.webp'
  },
  foto3: {
    name: 'Bosque frondoso',
    src: 'art/wallpapers/foto3.webp'
  },
  foto4: {
    name: 'Cordillera nevada',
    src: 'art/wallpapers/foto4.webp'
  },
  foto5: {
    name: 'Playa paradisíaca',
    src: 'art/wallpapers/foto5.webp'
  },
  foto6: {
    name: 'Noche estrellada',
    src: 'art/wallpapers/foto6.webp'
  },
  foto7: {
    name: 'Río sereno',
    src: 'art/wallpapers/foto7.webp'
  },
  foto8: {
    name: 'Ciudad al amanecer',
    src: 'art/wallpapers/foto8.webp'
  },
  'harbour-classic': {
    src: 'art/district/harbour-classic.webp'
  },
  'harbour-aero': {
    src: 'art/district/harbour-aero.webp'
  },
  'harbour-metro': {
    src: 'art/district/harbour-metro.webp'
  },
  'harbour-nova': {
    src: 'art/district/harbour-nova.webp'
  },
  procBliss: {
    name: 'Colinas clásicas',
    src: 'art/wallpapers/proc-bliss.jpg'
  },
  procDesert: {
    name: 'Desierto clásico',
    src: 'art/wallpapers/proc-desert.jpg'
  },
  procNight: {
    name: 'Noche clásica',
    src: 'art/wallpapers/proc-night.jpg'
  }
};

NS.MontaAssets = {
  'aero-ram': {
    'image': 'art/montapc/renders/aero-ram.webp',
    'glb': 'art/montapc/renders/aero-ram.glb'
  },
  'metro-drive': {
    'image': 'art/montapc/renders/metro-drive.webp',
    'glb': 'art/montapc/renders/metro-drive.glb'
  },
  'nova-link': {
    'image': 'art/montapc/renders/nova-link.webp',
    'glb': 'art/montapc/renders/nova-link.glb'
  },
  'aero-coprocessor': {
    'image': 'art/montapc/renders/aero-coprocessor.webp',
    'glb': 'art/montapc/renders/aero-coprocessor.glb'
  },
  'classic-ram': {
    'image': 'art/montapc/renders/classic-ram.webp',
    'glb': 'art/montapc/renders/classic-ram.glb'
  },
  'classic-cpu': {
    'image': 'art/montapc/renders/classic-cpu.webp',
    'glb': 'art/montapc/renders/classic-cpu.glb'
  },
  'classic-drive': {
    'image': 'art/montapc/renders/classic-drive.webp',
    'glb': 'art/montapc/renders/classic-drive.glb'
  },
  'classic-gpu': {
    'image': 'art/montapc/renders/classic-gpu.webp',
    'glb': 'art/montapc/renders/classic-gpu.glb'
  },
  'aero-drive': {
    'image': 'art/montapc/renders/aero-drive.webp',
    'glb': 'art/montapc/renders/aero-drive.glb'
  },
  'metro-ram': {
    'image': 'art/montapc/renders/metro-ram.webp',
    'glb': 'art/montapc/renders/metro-ram.glb'
  },
  'metro-cpu': {
    'image': 'art/montapc/renders/metro-cpu.webp',
    'glb': 'art/montapc/renders/metro-cpu.glb'
  },
  'metro-gpu': {
    'image': 'art/montapc/renders/metro-gpu.webp',
    'glb': 'art/montapc/renders/metro-gpu.glb'
  },
  'nova-ram': {
    'image': 'art/montapc/renders/nova-ram.webp',
    'glb': 'art/montapc/renders/nova-ram.glb'
  },
  'nova-cpu': {
    'image': 'art/montapc/renders/nova-cpu.webp',
    'glb': 'art/montapc/renders/nova-cpu.glb'
  },
  'nova-drive': {
    'image': 'art/montapc/renders/nova-drive.webp',
    'glb': 'art/montapc/renders/nova-drive.glb'
  },
  'nova-gpu': {
    'image': 'art/montapc/renders/nova-gpu.webp',
    'glb': 'art/montapc/renders/nova-gpu.glb'
  }
};

NS.AeroAssets = {
  image: 'art/montapc/renders/aero-gpu.webp',
  glb: 'art/montapc/renders/aero-gpu.glb'
};

export const MontaAssets = NS.MontaAssets;
export const AeroAssets = NS.AeroAssets;
export const walls = Assets.walls;
