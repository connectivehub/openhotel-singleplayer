const path = require('path')
const webpack = require('webpack')
const { VueLoaderPlugin } = require('vue-loader')
const HtmlWebpackPlugin = require('html-webpack-plugin')

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production'

  return {
    mode: isProduction ? 'production' : 'development',
    entry: './src/index.ts',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.[contenthash].js',
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.json'],
      alias: {
        vue$: 'vue/dist/vue.esm.js',
      },
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          loader: 'ts-loader',
          options: {
            appendTsSuffixTo: [/\.vue$/],
            transpileOnly: true,
          },
        },
        {
          test: /\.vue$/,
          loader: 'vue-loader',
        },
        {
          test: /\.styl(us)?$/,
          use: ['vue-style-loader', 'css-loader', 'stylus-loader'],
        },
        {
          test: /\.css$/,
          use: ['vue-style-loader', 'css-loader'],
        },
        {
          test: /\.(jpe?g|png|gif|mp3|wav|ogg|svg)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        'process.env': JSON.stringify({
          RESOURCES_BASE: process.env.RESOURCES_BASE || '/resources/gamedata/',
        }),
      }),
      new VueLoaderPlugin(),
      new HtmlWebpackPlugin({
        title: 'Open Hotel',
        favicon: './public/favicon.ico',
        template: './public/index.html',
      }),
    ],
    devtool: isProduction ? false : 'eval-cheap-module-source-map',
    devServer: {
      static: {
        directory: path.resolve(__dirname, 'public'),
        publicPath: '/',
      },
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: ['.agent37.app', '.freebuff.site', 'localhost'],
      historyApiFallback: true,
      client: {
        overlay: true,
      },
      hot: true,
    },
  }
}
