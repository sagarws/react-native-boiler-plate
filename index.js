/**
 * @format
 */

// Secure randomness for Remote Terminal's keys (crypto.getRandomValues). Must load first.
import 'react-native-get-random-values';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
