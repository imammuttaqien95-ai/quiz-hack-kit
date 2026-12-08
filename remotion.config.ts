import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Setting render lokal yang sudah teruji cepat & ringan (sesuaikan dengan mesinmu)
Config.setConcurrency(4);
Config.setJpegQuality(80);
Config.setCrf(23);
Config.setX264Preset("veryfast");
