import { Redirect } from 'expo-router';

/** Placeholder route for the center "+" tab; the tab button opens /log instead of this screen. */
export default function Add() {
  return <Redirect href="/log" />;
}
